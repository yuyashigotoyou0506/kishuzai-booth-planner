import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownUp,
  ArrowLeft,
  Building2,
  Download,
  Factory,
  Grid,
  LayoutGrid,
  List,
  Package,
  Plus,
  Search,
  SquareDashed,
  Star,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  ALL_GENRES,
  CatalogItem,
  DEFAULT_WOOD_COLOR,
  PlacedItem,
  StageConfig,
  StageShape,
} from '../types/layout';
import { getDefaultEdges } from '../utils/geometry';
import { ItemIllustration } from './CatalogIllustrations';

interface LeftSidebarProps {
  stageConfig: StageConfig;
  onChangeStage: (config: StageConfig) => void;
  catalog: CatalogItem[];
  placedItems: PlacedItem[];
  onAddCatalogItemToStage: (item: CatalogItem) => void;
  onRegisterCatalogItem: (item: Omit<CatalogItem, 'id'>) => void;
  onDeleteCatalogItem: (id: string) => void;
  onImportCsv: (file: File) => void;
  onExportCatalogCsv: () => void;
  onAddObstacle: (params: {
    type: string;
    name: string;
    w: number;
    h: number;
    z: number;
  }) => void;
  onAddZone: (w: number, h: number) => void;
  onAddVisitor: (type: string) => void;
}

type TabKey = 'catalog' | 'stage' | 'env' | 'register';
type CatalogBrowseMode = 'genres' | 'makers' | 'favorites' | 'all';
type SortMode = 'default' | 'width_asc' | 'width_desc';

const FAVORITES_STORAGE_KEY = 'kishuzai_catalog_favorites_v1';

interface GenreStyle {
  bg: string;
  accent: string;
  order: number;
}

const GENRE_STYLES: Record<string, GenreStyle> = {
  テーブル: { bg: 'bg-[#fdf1de]', accent: 'text-[#a35e1f]', order: 1 },
  イス: { bg: 'bg-[#e7f7ec]', accent: 'text-[#287c4b]', order: 2 },
  ベンチ: { bg: 'bg-[#f8efe0]', accent: 'text-[#8c5320]', order: 3 },
  ソファ: { bg: 'bg-[#fdece7]', accent: 'text-[#c24d33]', order: 4 },
  棚: { bg: 'bg-[#f4eefb]', accent: 'text-[#6c4aa3]', order: 5 },
  展示台: { bg: 'bg-[#fff2dc]', accent: 'text-[#b56614]', order: 6 },
  屋台: { bg: 'bg-[#fff2dc]', accent: 'text-[#b56614]', order: 7 },
  ラック: { bg: 'bg-[#e5f5fa]', accent: 'text-[#267c9c]', order: 8 },
  パネル: { bg: 'bg-[#eef2fb]', accent: 'text-[#3c5fa3]', order: 9 },
  タペストリー: { bg: 'bg-[#eef2fb]', accent: 'text-[#3c5fa3]', order: 10 },
  玩具: { bg: 'bg-[#fef6dc]', accent: 'text-[#9e7012]', order: 11 },
  床材: { bg: 'bg-[#f3ece2]', accent: 'text-[#735438]', order: 12 },
  ラグ: { bg: 'bg-[#eaf6e8]', accent: 'text-[#367a3e]', order: 13 },
  サンプル: { bg: 'bg-[#f7efe4]', accent: 'text-[#855a2c]', order: 14 },
  展示会備品: { bg: 'bg-[#e8f0f8]', accent: 'text-[#335b82]', order: 15 },
};

function getGenreStyle(genre: string): GenreStyle {
  return (
    GENRE_STYLES[genre] || {
      bg: 'bg-[#f3ecd8]',
      accent: 'text-[#6e5a47]',
      order: 99,
    }
  );
}

/** メーカーの看板アイテム（アイコン表示用）を選ぶ */
function pickRepresentativeItem(maker: string, items: CatalogItem[]): CatalogItem {
  const priorityMatchers: Record<string, (it: CatalogItem) => boolean> = {
    'G.WORKS': (it) => it.name.includes('ロッキングチェア'),
    'Re-barrack': (it) => it.name.includes('ハシゴシェルフ') || it.genre === 'ソファ',
    白樫木材: (it) => it.name.includes('アドベンチー'),
    ソマノベース: (it) => it.name.includes('MODORINAE'),
    アトリエやどり: (it) => it.name.includes('マルシェ屋台'),
    和歌山県: (it) => it.name.includes('木の玉プール'),
  };
  const matcher = priorityMatchers[maker];
  if (matcher) {
    const found = items.find(matcher);
    if (found) return found;
  }
  return items[0];
}

function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // 無視
  }
  return [];
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  stageConfig,
  onChangeStage,
  catalog,
  placedItems,
  onAddCatalogItemToStage,
  onRegisterCatalogItem,
  onDeleteCatalogItem,
  onImportCsv,
  onExportCatalogCsv,
  onAddObstacle,
  onAddZone,
  onAddVisitor,
}) => {
  const [tab, setTab] = useState<TabKey>('catalog');

  // 展示品ブラウズ状態（デフォルトはジャンル別、メーカー別・お気に入りにも切替可能）
  const [browseMode, setBrowseMode] = useState<CatalogBrowseMode>('genres');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedMaker, setSelectedMaker] = useState<string | null>(null);

  const [searchText, setSearchText] = useState('');
  const [filterGenre, setFilterGenre] = useState('');
  const [filterMaker, setFilterMaker] = useState('');
  const [filterMaterial, setFilterMaterial] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // 無視
    }
  }, [favorites]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((fid) => fid !== id) : [...prev, id]
    );
  };

  // 新規登録フォーム
  const [newName, setNewName] = useState('');
  const [newW, setNewW] = useState(60);
  const [newH, setNewH] = useState(40);
  const [newZ, setNewZ] = useState(70);
  const [newGenre, setNewGenre] = useState<string>('テーブル');
  const [newMaker, setNewMaker] = useState('');
  const [newMaterial, setNewMaterial] = useState('スギ');
  const [newColor, setNewColor] = useState(DEFAULT_WOOD_COLOR);
  const csvInputRef = useRef<HTMLInputElement>(null);

  // 障害物・区画・来場者フォーム
  const [obsType, setObsType] = useState('柱（四角）');
  const [obsName, setObsName] = useState('柱（四角）');
  const [obsW, setObsW] = useState(50);
  const [obsH, setObsH] = useState(50);
  const [obsZ, setObsZ] = useState(250);
  const [zoneW, setZoneW] = useState(200);
  const [zoneH, setZoneH] = useState(200);
  const [visitorType, setVisitorType] = useState('お母さんと赤ちゃん');

  // メイン画面対象カタログ（「雑貨」は天板詳細レイアウト専用）
  const mainCatalog = useMemo(
    () => catalog.filter((c) => c.genre !== '雑貨'),
    [catalog]
  );

  // 現在配置中のアイテム個数を集計
  const placedCountByKey = useMemo(() => {
    const byId = new Map<string, number>();
    const byName = new Map<string, number>();
    for (const p of placedItems) {
      if (p.catalogId) {
        byId.set(p.catalogId, (byId.get(p.catalogId) || 0) + 1);
      }
      byName.set(p.name, (byName.get(p.name) || 0) + 1);
    }
    return { byId, byName };
  }, [placedItems]);

  const getPlacedCount = (item: CatalogItem) =>
    placedCountByKey.byId.get(item.id) ?? placedCountByKey.byName.get(item.name) ?? 0;

  // ジャンル集計
  const genreSummaries = useMemo(() => {
    const map = new Map<string, { genre: string; count: number; placedCount: number }>();
    for (const item of mainCatalog) {
      const g = item.genre || 'その他';
      const cur = map.get(g) || { genre: g, count: 0, placedCount: 0 };
      cur.count += 1;
      cur.placedCount += getPlacedCount(item);
      map.set(g, cur);
    }
    return Array.from(map.values()).sort((a, b) => {
      const oa = getGenreStyle(a.genre).order;
      const ob = getGenreStyle(b.genre).order;
      if (oa !== ob) return oa - ob;
      return b.count - a.count;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mainCatalog, placedCountByKey]);

  // メーカー集計（代表展示品・取り扱いジャンル・現在配置数つき）
  const makerSummaries = useMemo(() => {
    const map = new Map<string, CatalogItem[]>();
    for (const item of mainCatalog) {
      const m = item.maker?.trim() || 'その他・未設定';
      const arr = map.get(m) || [];
      arr.push(item);
      map.set(m, arr);
    }
    return Array.from(map.entries())
      .map(([maker, list]) => {
        const genres = Array.from(new Set(list.map((it) => it.genre)));
        const placedCount = list.reduce((sum, it) => sum + getPlacedCount(it), 0);
        const rep = pickRepresentativeItem(maker, list);
        return { maker, count: list.length, genres, placedCount, rep };
      })
      .sort((a, b) => b.count - a.count);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mainCatalog, placedCountByKey]);

  const isSearching = searchText.trim().length > 0;
  const showingGenreGrid = browseMode === 'genres' && !selectedGenre && !isSearching;
  const showingMakerGrid = browseMode === 'makers' && !selectedMaker && !isSearching;

  // 現在表示中のベース一覧
  const baseListForFilters = useMemo(() => {
    if (isSearching) return mainCatalog;
    if (browseMode === 'favorites') {
      return mainCatalog.filter((c) => favorites.includes(c.id));
    }
    if (browseMode === 'genres' && selectedGenre) {
      return mainCatalog.filter((c) => (c.genre || 'その他') === selectedGenre);
    }
    if (browseMode === 'makers' && selectedMaker) {
      return mainCatalog.filter((c) => (c.maker?.trim() || 'その他・未設定') === selectedMaker);
    }
    return mainCatalog;
  }, [mainCatalog, browseMode, selectedGenre, selectedMaker, favorites, isSearching]);

  // 存在する絞り込み選択肢のみ抽出
  const availableGenres = useMemo(
    () => Array.from(new Set(baseListForFilters.map((c) => c.genre).filter(Boolean))),
    [baseListForFilters]
  );
  const availableMaterials = useMemo(
    () => Array.from(new Set(baseListForFilters.map((c) => c.material).filter(Boolean))),
    [baseListForFilters]
  );
  const availableMakers = useMemo(
    () => Array.from(new Set(baseListForFilters.map((c) => c.maker).filter(Boolean))),
    [baseListForFilters]
  );

  const displayedItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = baseListForFilters.filter((c) => {
      if (filterGenre && c.genre !== filterGenre) return false;
      if (filterMaker && c.maker !== filterMaker) return false;
      if (filterMaterial && c.material !== filterMaterial) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.maker.toLowerCase().includes(q) &&
        !c.genre.toLowerCase().includes(q) &&
        !c.material.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortMode === 'width_asc') return [...list].sort((a, b) => a.w - b.w);
    if (sortMode === 'width_desc') return [...list].sort((a, b) => b.w - a.w);
    return list;
  }, [baseListForFilters, searchText, filterGenre, filterMaker, filterMaterial, sortMode]);

  const resetSubFilters = () => {
    setFilterGenre('');
    setFilterMaker('');
    setFilterMaterial('');
    setSortMode('default');
  };

  const enterGenre = (genre: string) => {
    setSelectedGenre(genre);
    setSelectedMaker(null);
    resetSubFilters();
  };

  const enterMaker = (maker: string) => {
    setSelectedMaker(maker);
    setSelectedGenre(null);
    resetSubFilters();
  };

  const switchBrowseMode = (mode: CatalogBrowseMode) => {
    setBrowseMode(mode);
    setSelectedGenre(null);
    setSelectedMaker(null);
    resetSubFilters();
  };

  const handleShapeChange = (shape: StageShape) => {
    onChangeStage({ shape, edges: getDefaultEdges(shape) });
  };

  const handleEdgeChange = (idx: number, value: number) => {
    const next = [...stageConfig.edges];
    next[idx] = Math.max(20, value || 20);
    onChangeStage({ ...stageConfig, edges: next });
  };

  const edgeLabels: Record<StageShape, string[]> = {
    rect: ['A (上辺 cm)', 'B (右辺 cm)', 'C (下辺 cm)', 'D (左辺 cm)'],
    triangle: ['A (底辺 cm)', 'B (右辺 cm)', 'C (左辺 cm)'],
    pentagon: ['A (右上 cm)', 'B (右下 cm)', 'C (下辺 cm)', 'D (左下 cm)', 'E (左上 cm)'],
    circle: ['A (直径 cm)'],
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onRegisterCatalogItem({
      name: newName.trim(),
      w: Math.max(1, newW),
      h: Math.max(1, newH),
      z: Math.max(0, newZ),
      genre: newGenre,
      maker: newMaker.trim(),
      material: newMaterial.trim(),
      color: newColor,
    });
    setNewName('');
    if (newGenre !== '雑貨') {
      setTab('catalog');
      setBrowseMode('genres');
      setSelectedGenre(newGenre);
      setSelectedMaker(null);
    }
  };

  const tabs: {
    key: TabKey;
    label: string;
    icon: React.FC<{ className?: string }>;
    badgeBg: string;
  }[] = [
    { key: 'catalog', label: '展示品', icon: Package, badgeBg: 'bg-[#46b272]' },
    { key: 'stage', label: '会場', icon: Grid, badgeBg: 'bg-[#be7b3c]' },
    { key: 'env', label: '区画・人', icon: SquareDashed, badgeBg: 'bg-[#4db3d6]' },
    { key: 'register', label: '登録/CSV', icon: Plus, badgeBg: 'bg-[#e8a838]' },
  ];

  const cycleSortMode = () => {
    setSortMode((s) =>
      s === 'default' ? 'width_asc' : s === 'width_asc' ? 'width_desc' : 'default'
    );
  };

  return (
    <aside className="w-[306px] bg-[#f9f5e6] border-r-[3px] border-[#e5d8bc] flex flex-col shrink-0 z-20 no-print">
      {/* たぬきスマホ風アプリタブ */}
      <div className="p-2 grid grid-cols-4 gap-1.5 bg-[#fffdf5] border-b-2 border-[#e9dec6]">
        {tabs.map(({ key, label, icon: Icon, badgeBg }) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`ac-btn py-1.5 px-1 rounded-2xl flex flex-col items-center gap-1 cursor-pointer transition ${
                active
                  ? 'bg-[#f4ecd5] ring-2 ring-[#be7b3c]/50'
                  : 'hover:bg-[#faf5e7]'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-xl flex items-center justify-center text-white shadow-xs transition-transform ${badgeBg} ${
                  active ? 'scale-105' : 'opacity-80'
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <span
                className={`text-[10.5px] font-extrabold leading-none ${
                  active ? 'text-[#4a3728]' : 'text-[#7c6855]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>

      {/* タブコンテンツ */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {/* 1. 展示品カタログ（ジャンル / メーカー / お気に） */}
        {tab === 'catalog' && (
          <>
            {/* 検索バー＆モード切替（ジャンル / メーカー / お気に） */}
            <div className="bg-[#fffdf5] border-2 border-[#e6dac0] rounded-2xl p-2 space-y-2 shadow-xs">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#a08d76] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="商品名・メーカー・樹種で検索..."
                  className="w-full pl-8 pr-7 py-1.5 text-xs font-bold bg-[#f9f5e6] border-2 border-[#e5d8bc] rounded-full focus:outline-none focus:border-[#46b272] transition"
                />
                {searchText && (
                  <button
                    type="button"
                    onClick={() => setSearchText('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9a8770] hover:text-[#4a3728] cursor-pointer"
                    title="検索クリア"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-1 bg-[#f3ecd8] p-1 rounded-full">
                {(
                  [
                    { key: 'genres', label: 'ジャンル', icon: LayoutGrid },
                    { key: 'makers', label: 'メーカー', icon: Factory },
                    { key: 'favorites', label: `お気に(${favorites.length})`, icon: Star },
                  ] as const
                ).map(({ key, label, icon: Icon }) => {
                  const active = !isSearching && browseMode === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setSearchText('');
                        switchBrowseMode(key);
                      }}
                      className={`ac-btn py-1 px-1.5 rounded-full text-[10.5px] font-extrabold flex items-center justify-center gap-1 cursor-pointer transition ${
                        active
                          ? 'bg-[#46b272] text-white shadow-xs'
                          : 'text-[#6e5a47] hover:text-[#4a3728]'
                      }`}
                    >
                      <Icon className="w-3 h-3 shrink-0" />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* A) ジャンル別タイル画面（デフォルト） */}
            {showingGenreGrid && (
              <div className="space-y-2.5">
                <div className="px-1 flex items-center justify-between text-[11px] font-extrabold text-[#7c6855]">
                  <span>ジャンルから選ぶ</span>
                  <span className="tabular-nums">{genreSummaries.length}種類 / {mainCatalog.length}点</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {genreSummaries.map(({ genre, count, placedCount }) => {
                    const st = getGenreStyle(genre);
                    return (
                      <button
                        key={genre}
                        type="button"
                        onClick={() => enterGenre(genre)}
                        className="ac-btn ac-card p-2 text-left hover:border-[#46b272] hover:-translate-y-0.5 transition-all cursor-pointer flex items-center gap-2 relative"
                      >
                        <div
                          className={`w-11 h-11 rounded-xl ${st.bg} flex items-center justify-center shrink-0 border border-black/5`}
                        >
                          <ItemIllustration genre={genre} className="w-9 h-9" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-extrabold text-[#4a3728] truncate">
                            {genre}
                          </div>
                          <div className="text-[10.5px] font-bold text-[#8a7763] tabular-nums mt-0.5">
                            {count}品目
                          </div>
                        </div>
                        {placedCount > 0 && (
                          <span
                            className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1.5 rounded-full bg-[#46b272] text-white text-[10px] font-extrabold flex items-center justify-center shadow-xs tabular-nums"
                            title={`このジャンルから${placedCount}点を配置中`}
                          >
                            {placedCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => switchBrowseMode('all')}
                  className="ac-btn ac-btn-cream w-full py-2 rounded-full text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <List className="w-3.5 h-3.5 text-[#be7b3c]" />
                  全{mainCatalog.length}品目を一覧で見る
                </button>
              </div>
            )}

            {/* B) メーカー別タイル画面 */}
            {showingMakerGrid && (
              <div className="space-y-2.5">
                <div className="px-1 flex items-center justify-between text-[11px] font-extrabold text-[#7c6855]">
                  <span>メーカー・事業者から選ぶ</span>
                  <span className="tabular-nums">{makerSummaries.length}事業者</span>
                </div>

                <div className="space-y-2">
                  {makerSummaries.map(({ maker, count, genres, placedCount, rep }) => (
                    <button
                      key={maker}
                      type="button"
                      onClick={() => enterMaker(maker)}
                      className="ac-btn ac-card w-full p-2.5 text-left hover:border-[#46b272] hover:-translate-y-0.5 transition-all cursor-pointer flex items-center gap-2.5 relative"
                    >
                      {/* メーカーの看板展示品イラスト */}
                      <div className="w-11 h-11 rounded-xl bg-[#f7f1e1] flex items-center justify-center shrink-0 border border-[#e5d8bc]">
                        <ItemIllustration
                          genre={rep.genre}
                          name={rep.name}
                          maker={rep.maker}
                          woodColor={rep.color}
                          className="w-9 h-9"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xs font-extrabold text-[#4a3728] truncate">
                            {maker}
                          </span>
                          <span className="text-[10.5px] font-extrabold text-[#8d5420] bg-[#f5e7cf] px-2 py-0.5 rounded-full shrink-0 tabular-nums">
                            {count}点
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-1 flex-wrap">
                          {genres.slice(0, 4).map((g) => (
                            <span
                              key={g}
                              className="px-1.5 py-0.5 rounded-md bg-[#f3ecd8] text-[#6e5a47] text-[9.5px] font-bold"
                            >
                              {g}
                            </span>
                          ))}
                          {genres.length > 4 && (
                            <span className="text-[9.5px] font-bold text-[#9a8770]">
                              +{genres.length - 4}
                            </span>
                          )}
                        </div>
                      </div>
                      {placedCount > 0 && (
                        <span
                          className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1.5 rounded-full bg-[#46b272] text-white text-[10px] font-extrabold flex items-center justify-center shadow-xs tabular-nums"
                          title={`このメーカーから${placedCount}点を配置中`}
                        >
                          {placedCount}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* C) ジャンル選択後 / メーカー選択後 / お気に入り / 全一覧 / 検索結果 */}
            {!showingGenreGrid && !showingMakerGrid && (
              <div className="space-y-2.5">
                {/* 戻るヘッダー（ジャンル or メーカー or 全一覧） */}
                {!isSearching && browseMode === 'genres' && selectedGenre && (
                  <div className="flex items-center justify-between gap-2 bg-[#fffdf5] border-2 border-[#e6dac0] rounded-2xl px-2.5 py-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGenre(null);
                        resetSubFilters();
                      }}
                      className="ac-btn px-2.5 py-1 rounded-full bg-[#f3ecd8] hover:bg-[#e8dec0] text-[#4a3728] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      ジャンルへ
                    </button>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <ItemIllustration genre={selectedGenre} className="w-7 h-7 shrink-0" />
                      <span className="text-xs font-extrabold text-[#4a3728] truncate">
                        {selectedGenre}
                      </span>
                      <span className="text-[10.5px] font-extrabold text-[#7c6855] tabular-nums">
                        ({displayedItems.length})
                      </span>
                    </div>
                  </div>
                )}

                {!isSearching && browseMode === 'makers' && selectedMaker && (
                  <div className="flex items-center justify-between gap-2 bg-[#fffdf5] border-2 border-[#e6dac0] rounded-2xl px-2.5 py-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMaker(null);
                        resetSubFilters();
                      }}
                      className="ac-btn px-2.5 py-1 rounded-full bg-[#f3ecd8] hover:bg-[#e8dec0] text-[#4a3728] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      メーカーへ
                    </button>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Factory className="w-4 h-4 text-[#be7b3c] shrink-0" />
                      <span className="text-xs font-extrabold text-[#4a3728] truncate">
                        {selectedMaker}
                      </span>
                      <span className="text-[10.5px] font-extrabold text-[#7c6855] tabular-nums">
                        ({displayedItems.length})
                      </span>
                    </div>
                  </div>
                )}

                {!isSearching && browseMode === 'all' && (
                  <div className="flex items-center justify-between gap-2 bg-[#fffdf5] border-2 border-[#e6dac0] rounded-2xl px-2.5 py-1.5">
                    <button
                      type="button"
                      onClick={() => switchBrowseMode('genres')}
                      className="ac-btn px-2.5 py-1 rounded-full bg-[#f3ecd8] hover:bg-[#e8dec0] text-[#4a3728] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      ジャンルへ
                    </button>
                    <span className="text-xs font-extrabold text-[#4a3728]">
                      すべての展示品 ({displayedItems.length})
                    </span>
                  </div>
                )}

                {isSearching && (
                  <div className="px-2.5 py-1.5 rounded-xl bg-[#e3f5e9] text-[#287c4b] text-[11px] font-extrabold flex items-center justify-between">
                    <span>「{searchText}」の検索結果</span>
                    <span className="tabular-nums">{displayedItems.length}件</span>
                  </div>
                )}

                {/* スマート絞り込みボックス（ジャンルピル／材質ピル／メーカー／並び替え） */}
                {baseListForFilters.length > 0 && (
                  <div className="bg-[#fffdf5] border-2 border-[#e6dac0] rounded-2xl p-2 space-y-2">
                    {/* メーカー選択中や一覧時は「ジャンル」ピルで絞り込み */}
                    {!selectedGenre && availableGenres.length > 1 && (
                      <div className="flex items-center gap-1 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setFilterGenre('')}
                          className={`ac-btn px-2 py-0.5 rounded-full text-[10.5px] font-extrabold cursor-pointer ${
                            filterGenre === ''
                              ? 'bg-[#46b272] text-white'
                              : 'bg-[#edf7f0] text-[#2c7a4b] hover:bg-[#dbf0e2]'
                          }`}
                        >
                          全ジャンル
                        </button>
                        {availableGenres.map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setFilterGenre((cur) => (cur === g ? '' : g))}
                            className={`ac-btn px-2 py-0.5 rounded-full text-[10.5px] font-extrabold cursor-pointer ${
                              filterGenre === g
                                ? 'bg-[#46b272] text-white'
                                : 'bg-[#edf7f0] text-[#2c7a4b] hover:bg-[#dbf0e2]'
                            }`}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* 材質ピル */}
                    {availableMaterials.length > 1 && (
                      <div className="flex items-center gap-1 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setFilterMaterial('')}
                          className={`ac-btn px-2 py-0.5 rounded-full text-[10.5px] font-extrabold cursor-pointer ${
                            filterMaterial === ''
                              ? 'bg-[#be7b3c] text-white'
                              : 'bg-[#f4ecd8] text-[#6e5a47] hover:bg-[#e9dec2]'
                          }`}
                        >
                          全材質
                        </button>
                        {availableMaterials.map((mat) => (
                          <button
                            key={mat}
                            type="button"
                            onClick={() =>
                              setFilterMaterial((cur) => (cur === mat ? '' : mat))
                            }
                            className={`ac-btn px-2 py-0.5 rounded-full text-[10.5px] font-extrabold cursor-pointer ${
                              filterMaterial === mat
                                ? 'bg-[#be7b3c] text-white'
                                : 'bg-[#f4ecd8] text-[#6e5a47] hover:bg-[#e9dec2]'
                            }`}
                          >
                            {mat}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* メーカー絞り込み（メーカー選択中でないとき）＋幅並び替え */}
                    <div className="flex items-center gap-1.5">
                      {!selectedMaker && availableMakers.length > 1 && (
                        <select
                          value={filterMaker}
                          onChange={(e) => setFilterMaker(e.target.value)}
                          className="flex-1 min-w-0 text-[11px] font-bold px-2 py-1 bg-[#f9f5e6] border border-[#dfd1b2] rounded-xl text-[#4a3728]"
                        >
                          <option value="">メーカーすべて</option>
                          {availableMakers.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      )}

                      <button
                        type="button"
                        onClick={cycleSortMode}
                        className={`ac-btn px-2.5 py-1 rounded-xl text-[10.5px] font-extrabold flex items-center gap-1 shrink-0 cursor-pointer border ${
                          sortMode === 'default'
                            ? 'bg-[#f9f5e6] text-[#6e5a47] border-[#dfd1b2]'
                            : 'bg-[#e5f5fa] text-[#267c9c] border-[#b7dfec]'
                        }`}
                        title="幅サイズで並び替え"
                      >
                        <ArrowDownUp className="w-3 h-3" />
                        {sortMode === 'default'
                          ? '標準順'
                          : sortMode === 'width_asc'
                            ? '幅せま順'
                            : '幅ひろ順'}
                      </button>
                    </div>
                  </div>
                )}

                {/* 展示品カードリスト */}
                <div className="space-y-2">
                  {displayedItems.map((item) => {
                    const st = getGenreStyle(item.genre);
                    const placedCount = getPlacedCount(item);
                    const isFav = favorites.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className="group relative ac-card hover:border-[#46b272] hover:-translate-y-0.5 transition-all overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => onAddCatalogItemToStage(item)}
                          className="w-full text-left p-2.5 flex items-start gap-2.5 cursor-pointer"
                        >
                          {/* 専用ベクターイラストアイコン */}
                          <div
                            className={`w-11 h-11 rounded-xl ${st.bg} flex items-center justify-center shrink-0 border border-black/5 mt-0.5`}
                          >
                            <ItemIllustration
                              genre={item.genre}
                              name={item.name}
                              maker={item.maker}
                              woodColor={item.color}
                              className="w-9 h-9"
                            />
                          </div>
                          <div className="min-w-0 flex-1 pr-6">
                            <div className="text-xs font-extrabold text-[#4a3728] leading-snug">
                              {item.name}
                            </div>
                            <div className="text-[11px] font-bold text-[#7c6855] mt-0.5 tabular-nums">
                              W{item.w} × D{item.h}
                              {item.z > 0 ? ` × H${item.z}` : ''} cm
                            </div>
                            <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                              {!selectedGenre && (
                                <span className={`px-2 py-0.5 rounded-full ${st.bg} ${st.accent} text-[10px] font-extrabold`}>
                                  {item.genre}
                                </span>
                              )}
                              {item.material && (
                                <span className="px-2 py-0.5 rounded-full bg-[#f5e7cf] text-[#8d5420] text-[10px] font-extrabold">
                                  {item.material}
                                </span>
                              )}
                              {placedCount > 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-[#46b272] text-white text-[10px] font-extrabold tabular-nums">
                                  配置中 {placedCount}
                                </span>
                              )}
                              {!selectedMaker && item.maker && (
                                <span className="text-[10px] font-bold text-[#8a7763] truncate">
                                  {item.maker}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>

                        {/* 右上アクション（お気に入り星＆削除） */}
                        <div className="absolute top-2 right-2 flex flex-col gap-1">
                          <button
                            type="button"
                            onClick={() => toggleFavorite(item.id)}
                            className={`p-1 rounded-full transition cursor-pointer ${
                              isFav
                                ? 'text-[#e8a838] bg-[#fef6dc]'
                                : 'text-[#cbbca3] hover:text-[#e8a838] hover:bg-[#faf5e7]'
                            }`}
                            title={isFav ? 'お気に入り解除' : 'お気に入りに登録'}
                          >
                            <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-[#e8a838]' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCatalogItem(item.id)}
                            className="opacity-0 group-hover:opacity-100 p-1 rounded-full hover:bg-[#fde8e1] text-[#d95338] transition cursor-pointer"
                            title="カタログから削除"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {displayedItems.length === 0 && (
                    <div className="ac-card p-6 text-center space-y-2">
                      <p className="text-xs font-extrabold text-[#7c6855]">
                        {browseMode === 'favorites' && favorites.length === 0
                          ? 'お気に入りはまだ登録されていません'
                          : '条件に合う展示品がありません'}
                      </p>
                      {browseMode === 'favorites' && favorites.length === 0 ? (
                        <p className="text-[11px] font-medium text-[#96836d]">
                          展示品カードの ★ を押すと、よく使う備品をここにまとめられます。
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            resetSubFilters();
                            setSearchText('');
                          }}
                          className="ac-btn ac-btn-cream px-3 py-1 rounded-full text-[11px] font-extrabold cursor-pointer"
                        >
                          絞り込みをリセット
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* 2. 会場サイズ・形状設定 */}
        {tab === 'stage' && (
          <div className="space-y-3">
            <div className="ac-card p-3 space-y-2.5">
              <div className="text-xs font-extrabold text-[#8d5420] flex items-center gap-1.5">
                <Grid className="w-4 h-4" />
                会場のかたちを選ぶ
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { value: 'rect', label: '四角形' },
                    { value: 'triangle', label: '三角形' },
                    { value: 'pentagon', label: '五角形' },
                    { value: 'circle', label: '円形' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleShapeChange(opt.value)}
                    className={`ac-btn py-2 text-xs font-extrabold rounded-xl cursor-pointer ${
                      stageConfig.shape === opt.value
                        ? 'ac-btn-wood'
                        : 'ac-btn-cream'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="ac-card p-3 space-y-2.5">
              <div className="text-xs font-extrabold text-[#4a3728]">
                各辺の長さ（cm）
              </div>
              {edgeLabels[stageConfig.shape].map((lbl, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-[#6e5a47]">{lbl}</label>
                  <input
                    type="number"
                    min={50}
                    step={10}
                    value={stageConfig.edges[idx] ?? 300}
                    onChange={(e) => handleEdgeChange(idx, parseInt(e.target.value, 10))}
                    className="w-24 px-2.5 py-1.5 text-xs font-extrabold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl text-right tabular-nums focus:outline-none focus:border-[#46b272]"
                  />
                </div>
              ))}
            </div>

            <div className="ac-card p-3 space-y-2">
              <div className="text-xs font-extrabold text-[#46b272]">
                よく使うサイズプリセット
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { label: '1小間 3×3m', edges: [300, 300, 300, 300] },
                  { label: '2小間 6×3m', edges: [600, 300, 600, 300] },
                  { label: '商業施設 11×4m', edges: [1100, 400, 1100, 400] },
                  { label: '大型 9×6m', edges: [900, 600, 900, 600] },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => onChangeStage({ shape: 'rect', edges: p.edges })}
                    className="ac-btn ac-btn-cream px-2 py-2 text-[11px] font-bold rounded-xl cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. 障害物・区画割・来場者 */}
        {tab === 'env' && (
          <div className="space-y-3">
            <section className="ac-card p-3 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#4a3728]">
                <span className="w-6 h-6 rounded-lg bg-[#7c6855] text-white flex items-center justify-center">
                  <Building2 className="w-3.5 h-3.5" />
                </span>
                柱・壁・通路・防止柵
              </div>
              <select
                value={obsType}
                onChange={(e) => {
                  setObsType(e.target.value);
                  setObsName(e.target.value);
                  if (e.target.value === '通路') setObsZ(2);
                  else if (e.target.value === 'ガラス（防止柵）') {
                    setObsW(300);
                    setObsH(10);
                    setObsZ(140);
                  } else setObsZ(250);
                }}
                className="w-full px-2.5 py-1.5 text-xs font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl"
              >
                <option value="柱（四角）">柱（四角）</option>
                <option value="柱（円）">柱（円）</option>
                <option value="通路">通路</option>
                <option value="ガラス（防止柵）">ガラス（防止柵）</option>
                <option value="壁">壁（大理石）</option>
              </select>
              <input
                type="text"
                value={obsName}
                onChange={(e) => setObsName(e.target.value)}
                placeholder="名称（例: 防火扉・柱）"
                className="w-full px-2.5 py-1.5 text-xs font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl"
              />
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { label: 'W(幅)', val: obsW, set: setObsW },
                  { label: 'D(奥)', val: obsH, set: setObsH },
                  { label: 'H(高)', val: obsZ, set: setObsZ },
                ].map((f) => (
                  <div key={f.label}>
                    <span className="text-[10px] font-bold text-[#7c6855]">{f.label}</span>
                    <input
                      type="number"
                      value={f.val}
                      onChange={(e) => f.set(parseInt(e.target.value, 10) || 0)}
                      className="w-full px-2 py-1 text-xs font-bold bg-[#f9f5e6] border border-[#dfd1b2] rounded-lg tabular-nums"
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  onAddObstacle({ type: obsType, name: obsName || obsType, w: obsW, h: obsH, z: obsZ })
                }
                className="ac-btn ac-btn-wood w-full py-2 rounded-full text-xs font-extrabold cursor-pointer"
              >
                ＋ 図面に配置する
              </button>
            </section>

            <section className="ac-card p-3 space-y-2.5 bg-[#f2fbfe] border-[#bde3f2]">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#267c9c]">
                <span className="w-6 h-6 rounded-lg bg-[#4db3d6] text-white flex items-center justify-center">
                  <SquareDashed className="w-3.5 h-3.5" />
                </span>
                区画割（有効面積を自動計算）
              </div>
              <p className="text-[11px] font-medium text-[#477b90] leading-snug">
                柱や通路と重なった部分は自動で切り抜かれ、有効面積(㎡)が表示されます。
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] font-bold text-[#477b90]">W(幅 cm)</span>
                  <input
                    type="number"
                    value={zoneW}
                    onChange={(e) => setZoneW(parseInt(e.target.value, 10) || 50)}
                    className="w-full px-2.5 py-1 text-xs font-bold bg-white border-2 border-[#bce0ee] rounded-xl tabular-nums"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#477b90]">D(奥 cm)</span>
                  <input
                    type="number"
                    value={zoneH}
                    onChange={(e) => setZoneH(parseInt(e.target.value, 10) || 50)}
                    className="w-full px-2.5 py-1 text-xs font-bold bg-white border-2 border-[#bce0ee] rounded-xl tabular-nums"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => onAddZone(zoneW, zoneH)}
                className="ac-btn ac-btn-sky w-full py-2 rounded-full text-xs font-extrabold cursor-pointer"
              >
                ＋ 区画を追加する
              </button>
            </section>

            <section className="ac-card p-3 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#2f8c55]">
                <span className="w-6 h-6 rounded-lg bg-[#46b272] text-white flex items-center justify-center">
                  <Users className="w-3.5 h-3.5" />
                </span>
                来場者モデル（動線チェック）
              </div>
              <select
                value={visitorType}
                onChange={(e) => setVisitorType(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl"
              >
                <option value="男性">男性 (身長170cm)</option>
                <option value="女性">女性 (身長158cm)</option>
                <option value="こども">こども (身長120cm)</option>
                <option value="お母さんと赤ちゃん">お母さんと赤ちゃん (ベビーカー)</option>
                <option value="お父さんと赤ちゃん">お父さんと赤ちゃん (ベビーカー)</option>
              </select>
              <button
                type="button"
                onClick={() => onAddVisitor(visitorType)}
                className="ac-btn ac-btn-leaf w-full py-2 rounded-full text-xs font-extrabold cursor-pointer"
              >
                ＋ 来場者を配置する
              </button>
            </section>
          </div>
        )}

        {/* 4. 新規カタログ登録＆CSVインポート */}
        {tab === 'register' && (
          <div className="space-y-3">
            <form onSubmit={handleCreateCustom} className="ac-card p-3 space-y-2.5">
              <div className="text-xs font-extrabold text-[#8d5420]">
                新しい展示品をカタログに追加
              </div>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="製品名（必須）"
                className="w-full px-3 py-1.5 text-xs font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl focus:outline-none focus:border-[#46b272]"
              />
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { label: 'W(幅)', val: newW, set: setNewW },
                  { label: 'D(奥)', val: newH, set: setNewH },
                  { label: 'H(高)', val: newZ, set: setNewZ },
                ].map((f) => (
                  <div key={f.label}>
                    <span className="text-[10px] font-bold text-[#7c6855]">{f.label}</span>
                    <input
                      type="number"
                      value={f.val}
                      onChange={(e) => f.set(parseInt(e.target.value, 10) || 0)}
                      className="w-full px-2 py-1 text-xs font-bold bg-[#f9f5e6] border border-[#dfd1b2] rounded-lg tabular-nums"
                    />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={newGenre}
                  onChange={(e) => setNewGenre(e.target.value)}
                  className="px-2 py-1.5 text-xs font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl"
                >
                  {ALL_GENRES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-2 px-2.5 bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl">
                  <span className="text-[11px] font-bold text-[#7c6855]">色</span>
                  <input
                    type="color"
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    className="w-7 h-6 border-0 bg-transparent cursor-pointer"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={newMaker}
                  onChange={(e) => setNewMaker(e.target.value)}
                  placeholder="メーカー名"
                  className="px-2.5 py-1.5 text-xs font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl"
                />
                <input
                  type="text"
                  value={newMaterial}
                  onChange={(e) => setNewMaterial(e.target.value)}
                  placeholder="材質（スギ等）"
                  className="px-2.5 py-1.5 text-xs font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl"
                />
              </div>
              <button
                type="submit"
                className="ac-btn ac-btn-wood w-full py-2 rounded-full text-xs font-extrabold cursor-pointer"
              >
                ＋ カタログへ登録
              </button>
              <p className="text-[10.5px] font-medium text-[#7c6855]">
                ※ ジャンルを「雑貨」にすると天板詳細レイアウトの小物一覧へ追加されます。
              </p>
            </form>

            <section className="ac-card p-3 space-y-2 bg-[#f1faf4] border-[#bde4cb]">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#2b7d4d]">
                <Upload className="w-4 h-4" />
                CSVから一括とりこみ
              </div>
              <p className="text-[11px] font-medium text-[#46775a] leading-relaxed">
                Shift_JIS / UTF-8 両対応（従来HTML互換）
                <br />
                <code className="bg-white/90 px-1.5 py-0.5 rounded-md text-[10px] font-bold">
                  製品名,幅,奥行,高さ,ジャンル,メーカー,材質,色
                </code>
              </p>
              <input
                ref={csvInputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onImportCsv(f);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => csvInputRef.current?.click()}
                className="ac-btn ac-btn-leaf w-full py-2 rounded-full text-xs font-extrabold cursor-pointer"
              >
                CSVファイルを選ぶ（追加・更新）
              </button>
              <button
                type="button"
                onClick={onExportCatalogCsv}
                className="ac-btn ac-btn-cream w-full py-2 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                title="家具・小物すべての現在カタログを特別3Dモデル備考つきでCSV出力"
              >
                <Download className="w-3.5 h-3.5 text-[#2b7d4d]" />
                現在のカタログをCSV出力（{catalog.length}品目）
              </button>
            </section>
          </div>
        )}
      </div>
    </aside>
  );
};
