import React, { useMemo, useState } from 'react';
import { Box, Check, Columns2, Layers, Leaf, Link2, Search, Unlink2, X } from 'lucide-react';
import { CatalogItem, PlacedItem, ViewMode } from '../types/layout';
import { computeStageGeometry } from '../utils/geometry';
import { getShelfTiers } from '../three/models/furniture';
import { Stage2D } from './Stage2D';
import { Viewport3D } from './Viewport3D';
import { ItemIllustration } from './CatalogIllustrations';

interface DetailModalProps {
  parentItem: PlacedItem;
  zakkaCatalog: CatalogItem[];
  allCatalog?: CatalogItem[];
  onSave: (children: PlacedItem[], shelfLevels?: number) => void;
  onClose: () => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  parentItem,
  zakkaCatalog,
  allCatalog = [],
  onSave,
  onClose,
}) => {
  const isShelf = parentItem.genre === '棚';
  const isLadder =
    parentItem.name.includes('ハシゴシェルフ') || parentItem.name.includes('はしごシェルフ');
  const [shelfLevels, setShelfLevels] = useState<number>(
    parentItem.shelfLevels ?? (isLadder ? 3 : 4)
  );
  const [activeLevel, setActiveLevel] = useState<number>(0);

  const [children, setChildren] = useState<PlacedItem[]>(() =>
    JSON.parse(JSON.stringify(parentItem.children || []))
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [catalogTab, setCatalogTab] = useState<'zakka' | 'all'>('zakka');
  const [searchQuery, setSearchQuery] = useState('');
  /** 小物配置時に「商品名札」を自動セット＆グループ連結する */
  const [autoNamePlate, setAutoNamePlate] = useState(true);

  // 3Dプレビュー用のライブ合成親アイテム（段数変更も即時反映）
  const previewParent: PlacedItem = useMemo(
    () => ({
      ...parentItem,
      shelfLevels: isShelf ? shelfLevels : parentItem.shelfLevels,
      children,
    }),
    [parentItem, isShelf, shelfLevels, children]
  );

  // 棚の各段情報（高さ・寸法）
  const shelfTiers = useMemo(
    () => (isShelf ? getShelfTiers(previewParent) : []),
    [isShelf, previewParent]
  );

  const safeActiveLevel = isShelf
    ? Math.max(0, Math.min(shelfTiers.length - 1, activeLevel))
    : 0;
  const activeTier = isShelf ? shelfTiers[safeActiveLevel] : null;

  const stageW = activeTier ? activeTier.width : parentItem.w;
  const stageD = activeTier ? activeTier.depth : parentItem.h;

  const detailStageConfig = useMemo(
    () => ({ shape: 'rect' as const, edges: [stageW, stageD, stageW, stageD] }),
    [stageW, stageD]
  );
  const detailStageGeom = useMemo(
    () => computeStageGeometry(detailStageConfig),
    [detailStageConfig]
  );

  // 2D画面に表示する子アイテム（棚の場合は選択中の段のみ）
  const visibleChildren = useMemo(() => {
    if (!isShelf) return children;
    return children.filter((c) => {
      const lv = Math.max(0, Math.min(shelfTiers.length - 1, c.shelfLevel ?? 0));
      return lv === safeActiveLevel;
    });
  }, [children, isShelf, shelfTiers.length, safeActiveLevel]);

  // 左カタログに表示する候補（小物・雑貨 または 全展示品）
  const displayedCatalog = useMemo(() => {
    const base =
      catalogTab === 'zakka'
        ? zakkaCatalog
        : allCatalog.filter((c) => c.genre !== '棚' && c.genre !== '床材' && c.genre !== 'ラグ');
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.genre.toLowerCase().includes(q) ||
        c.maker.toLowerCase().includes(q)
    );
  }, [catalogTab, zakkaCatalog, allCatalog, searchQuery]);

  const handleChangeShelfLevels = (nextLevels: number) => {
    setShelfLevels(nextLevels);
    // 減った段に乗っていたアイテムは最上段に安全収容
    setChildren((prev) =>
      prev.map((c) => {
        const lv = c.shelfLevel ?? 0;
        return lv >= nextLevels ? { ...c, shelfLevel: nextLevels - 1 } : c;
      })
    );
    if (activeLevel >= nextLevels) {
      setActiveLevel(nextLevels - 1);
    }
  };

  const addItemToSurface = (cat: CatalogItem) => {
    const shouldAttachPlate =
      autoNamePlate &&
      !cat.name.includes('商品名札') &&
      !cat.name.includes('POP');

    const groupId = shouldAttachPlate
      ? `grp-${Date.now()}-${Math.floor(Math.random() * 1000)}`
      : undefined;

    const plateTemplate = zakkaCatalog.find((z) => z.name.includes('商品名札')) ?? {
      id: 'cat-1788857259856',
      name: '商品名札',
      w: 10,
      h: 4,
      z: 8,
      genre: '雑貨',
      maker: 'アトリエやどり',
      material: 'ヒノキ',
      color: '#5c4033',
    };

    // 基本は中央配置（名札付きで手前スペースが狭い場合は奥へ詰めて収める）
    let itemX = Math.max(0, Math.round((stageW / 2 - cat.w / 2) / 2) * 2);
    let itemY = Math.max(0, Math.round((stageD / 2 - cat.h / 2) / 2) * 2);
    let plateX = itemX + Math.round((cat.w - plateTemplate.w) / 2);
    let plateY = itemY + cat.h + 1;

    if (shouldAttachPlate) {
      if (cat.h + 1 + plateTemplate.h <= stageD) {
        // 手前に名札を置ける奥行きがある場合は、商品＋名札セット全体が奥行中央に収まるよう調整
        const totalD = cat.h + 1 + plateTemplate.h;
        itemY = Math.max(0, Math.round((stageD - totalD) / 2));
        plateY = itemY + cat.h + 1;
        plateX = Math.max(0, Math.min(stageW - plateTemplate.w, Math.round(itemX + (cat.w - plateTemplate.w) / 2)));
      } else {
        // 奥行きがギリギリ収まらない場合は商品の右横（手前寄り）に自動配置
        plateX = Math.min(Math.max(0, stageW - plateTemplate.w), itemX + cat.w + 1);
        plateY = Math.max(0, Math.min(stageD - plateTemplate.h, itemY + cat.h - plateTemplate.h));
      }
    }

    const newChild: PlacedItem = {
      id: `zakka-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      catalogId: cat.id,
      name: cat.name,
      w: cat.w,
      h: cat.h,
      z: cat.z,
      x: itemX,
      y: itemY,
      angle: 0,
      genre: cat.genre,
      maker: cat.maker,
      material: cat.material,
      color: cat.color,
      textColor: '#222222',
      labelState: 'name_only',
      ...(isShelf ? { shelfLevel: safeActiveLevel } : {}),
      ...(groupId ? { groupId } : {}),
    };

    const nextItems: PlacedItem[] = [newChild];
    if (shouldAttachPlate && groupId) {
      const namePlate: PlacedItem = {
        id: `zakka-plate-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        catalogId: plateTemplate.id,
        name: plateTemplate.name,
        w: plateTemplate.w,
        h: plateTemplate.h,
        z: plateTemplate.z,
        x: plateX,
        y: plateY,
        angle: 0,
        genre: plateTemplate.genre,
        maker: plateTemplate.maker,
        material: plateTemplate.material,
        color: plateTemplate.color,
        textColor: '#ffffff',
        labelState: 'name_only',
        ...(isShelf ? { shelfLevel: safeActiveLevel } : {}),
        groupId,
      };
      nextItems.push(namePlate);
    }

    setChildren((prev) => [...prev, ...nextItems]);
    setSelectedId(newChild.id);
  };

  // グループ連結されている場合は、元の商品と商品名札を一緒に平行移動
  const moveChild = (id: string, x: number, y: number) => {
    setChildren((prev) => {
      const target = prev.find((c) => c.id === id);
      if (!target) return prev;
      const dx = x - target.x;
      const dy = y - target.y;
      if (target.groupId) {
        return prev.map((c) =>
          c.groupId === target.groupId ? { ...c, x: c.x + dx, y: c.y + dy } : c
        );
      }
      return prev.map((c) => (c.id === id ? { ...c, x, y } : c));
    });
  };

  const rotateChild = (id: string, delta: number) => {
    setChildren((prev) =>
      prev.map((c) => (c.id === id ? { ...c, angle: (c.angle + delta) % 360 } : c))
    );
  };

  // 複製時はグループごと新groupIdでペア複製
  const duplicateChild = (id: string) => {
    const target = children.find((c) => c.id === id);
    if (!target) return;
    if (target.groupId) {
      const members = children.filter((c) => c.groupId === target.groupId);
      const newGroupId = `grp-dup-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const copies = members.map((m, idx) => ({
        ...m,
        id: `zakka-dup-${Date.now()}-${idx}`,
        x: m.x + 6,
        y: m.y + 6,
        groupId: newGroupId,
      }));
      const mainCopy = copies.find((c) => c.name === target.name) ?? copies[0];
      setChildren((prev) => [...prev, ...copies]);
      setSelectedId(mainCopy.id);
      return;
    }
    const copy: PlacedItem = {
      ...target,
      id: `zakka-dup-${Date.now()}`,
      x: target.x + 6,
      y: target.y + 6,
    };
    setChildren((prev) => [...prev, copy]);
    setSelectedId(copy.id);
  };

  // 削除時はグループ連結中のペアも一緒に削除
  const deleteChild = (id: string) => {
    const target = children.find((c) => c.id === id);
    if (target?.groupId) {
      setChildren((prev) => prev.filter((c) => c.groupId !== target.groupId));
    } else {
      setChildren((prev) => prev.filter((c) => c.id !== id));
    }
    if (selectedId === id) setSelectedId(null);
  };

  // グループ連結を解除して個別移動・個別削除できるようにする
  const ungroupChild = (groupId: string) => {
    setChildren((prev) =>
      prev.map((c) => (c.groupId === groupId ? { ...c, groupId: undefined } : c))
    );
  };

  const cycleLabel = (id: string) => {
    setChildren((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const next =
          c.labelState === 'full'
            ? 'name_only'
            : c.labelState === 'name_only'
              ? 'hidden'
              : 'full';
        return { ...c, labelState: next };
      })
    );
  };

  const updateChild = (id: string, patch: Partial<PlacedItem>) => {
    setChildren((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const selectedChild = useMemo(
    () => visibleChildren.find((c) => c.id === selectedId) ?? null,
    [visibleChildren, selectedId]
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#3a2d20]/50 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 no-print">
      <div className="animate-ac-pop bg-[#fffdf5] rounded-3xl shadow-2xl w-[96vw] h-[90vh] max-w-[1400px] flex flex-col overflow-hidden border-[3px] border-[#e2d5b8]">
        {/* モーダルヘッダー */}
        <div className="px-4 sm:px-5 py-3 bg-[#fffdf5] border-b-2 border-[#e9dec6] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-[#46b272] border-b-[3px] border-[#2e8953] flex items-center justify-center shrink-0">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold text-[#4a3728] truncate">
                {isShelf ? '棚の各段レイアウト' : '天板 詳細レイアウト'} — {parentItem.name}
              </h2>
              <p className="text-[11px] font-bold text-[#7c6855] tabular-nums">
                サイズ: W{stageW} × D{stageD} cm
                {isShelf && activeTier
                  ? ` ／ 全${shelfLevels}段（選択中: ${activeTier.label}・棚面高さ ${Math.round(activeTier.surfaceY)}cm）`
                  : ''}
                {' ／ '}配置合計: {children.length}点
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center bg-[#f3ecd8] p-1 rounded-full border-2 border-[#e3d6b8]">
              {(
                [
                  { mode: '2d', label: '2D', icon: Layers },
                  { mode: 'split', label: '2D+3D', icon: Columns2 },
                  { mode: '3d', label: '3D', icon: Box },
                ] as const
              ).map(({ mode, label, icon: Icon }) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`ac-btn px-2.5 py-1 rounded-full text-xs font-extrabold flex items-center gap-1 cursor-pointer ${
                    viewMode === mode
                      ? 'bg-[#be7b3c] text-white'
                      : 'text-[#6d5947] hover:text-[#4a3728]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onSave(children, isShelf ? shelfLevels : undefined)}
              className="ac-btn ac-btn-leaf px-4 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              確定して閉じる
            </button>
            <button
              type="button"
              onClick={onClose}
              className="ac-btn ac-btn-cream p-1.5 rounded-full cursor-pointer"
              title="キャンセル"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 棚専用：段切替タブバー＆段数変更 */}
        {isShelf && (
          <div className="px-4 py-2 bg-[#f9f5e6] border-b-2 border-[#e9dec6] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-extrabold text-[#6e5a47] mr-1">
                編集する段:
              </span>
              {shelfTiers.map((tier) => {
                const countInTier = children.filter(
                  (c) => Math.max(0, Math.min(shelfTiers.length - 1, c.shelfLevel ?? 0)) === tier.level
                ).length;
                const active = tier.level === safeActiveLevel;
                return (
                  <button
                    key={tier.level}
                    type="button"
                    onClick={() => {
                      setActiveLevel(tier.level);
                      setSelectedId(null);
                    }}
                    className={`ac-btn px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer border-2 transition ${
                      active
                        ? 'bg-[#46b272] text-white border-[#2e8953] shadow-sm'
                        : 'bg-[#fffdf5] text-[#4a3728] border-[#e2d5b8] hover:bg-[#f3ecd8]'
                    }`}
                  >
                    <span>{tier.label}</span>
                    <span
                      className={`text-[10px] tabular-nums px-1.5 py-0.2 rounded-full ${
                        active
                          ? 'bg-white/25 text-white'
                          : countInTier > 0
                            ? 'bg-[#e3f5e9] text-[#287c4b]'
                            : 'bg-[#f3ecd8] text-[#8a7763]'
                      }`}
                    >
                      {countInTier}点
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-extrabold text-[#7c6855]">段数:</span>
              <div className="flex items-center gap-1">
                {[2, 3, 4, 5, 6].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => handleChangeShelfLevels(n)}
                    className={`ac-btn px-2 py-0.5 rounded-lg text-[11px] font-extrabold cursor-pointer border ${
                      shelfLevels === n
                        ? 'bg-[#be7b3c] text-white border-[#985e27]'
                        : 'bg-[#fffdf5] text-[#6e5a47] border-[#dfd1b2] hover:bg-[#efe6ce]'
                    }`}
                  >
                    {n}段
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 本体 */}
        <div className="flex-1 flex min-h-0">
          {/* 左：配置する小物／展示品カタログ */}
          <div className="w-[268px] border-r-2 border-[#e9dec6] bg-[#f9f5e6] p-3 overflow-y-auto shrink-0 space-y-2.5">
            {/* 棚・天板用カタログ切替タブ */}
            <div className="grid grid-cols-2 gap-1 bg-[#ede4cc] p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => setCatalogTab('zakka')}
                className={`py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer transition ${
                  catalogTab === 'zakka'
                    ? 'bg-[#fffdf5] text-[#287c4b] shadow-sm'
                    : 'text-[#6e5a47] hover:text-[#4a3728]'
                }`}
              >
                小物・雑貨
              </button>
              <button
                type="button"
                onClick={() => setCatalogTab('all')}
                className={`py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer transition ${
                  catalogTab === 'all'
                    ? 'bg-[#fffdf5] text-[#287c4b] shadow-sm'
                    : 'text-[#6e5a47] hover:text-[#4a3728]'
                }`}
              >
                全展示品
              </button>
            </div>

            {/* 商品名札の自動セット配置トグル */}
            <label className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-2xl bg-[#fffdf5] border-2 border-[#e2d5b8] cursor-pointer select-none">
              <span className="text-[11px] font-extrabold text-[#4a3728] flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-[#46b272] shrink-0" />
                商品名札を自動配置
              </span>
              <input
                type="checkbox"
                checked={autoNamePlate}
                onChange={(e) => setAutoNamePlate(e.target.checked)}
                className="w-4 h-4 accent-[#46b272] cursor-pointer"
              />
            </label>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#8a7763] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="商品名・ジャンルで検索..."
                className="w-full pl-8 pr-2.5 py-1.5 text-xs font-bold bg-[#fffdf5] border-2 border-[#e2d5b8] rounded-xl focus:outline-none focus:border-[#46b272]"
              />
            </div>

            <p className="text-[11px] font-medium text-[#7c6855] leading-snug">
              {isShelf && activeTier
                ? `タップで「${activeTier.label}」へ配置。右の3Dで全段の立体配置を確認できます。`
                : 'タップして天板へ配置。右の3D画面ですぐに立体確認できます。'}
            </p>

            <div className="space-y-2">
              {displayedCatalog.map((z) => {
                const placedNum = children.filter(
                  (c) => c.catalogId === z.id || c.name === z.name
                ).length;
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => addItemToSurface(z)}
                    className="ac-btn ac-card w-full text-left p-2 flex items-center gap-2.5 hover:border-[#46b272] transition cursor-pointer relative"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#faf3e1] border border-[#e5d8bc] flex items-center justify-center shrink-0">
                      <ItemIllustration
                        genre={z.genre}
                        name={z.name}
                        maker={z.maker}
                        woodColor={z.color}
                        className="w-9 h-9"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-extrabold text-[#4a3728] leading-snug">
                        {z.name}
                      </div>
                      <div className="text-[10.5px] font-bold text-[#7c6855] mt-0.5 tabular-nums">
                        W{z.w} × D{z.h} × H{z.z} cm
                      </div>
                      <div className="flex items-center gap-1 mt-1 flex-wrap">
                        {z.material && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#f5e7cf] text-[#8d5420] text-[9.5px] font-extrabold">
                            {z.material}
                          </span>
                        )}
                        {placedNum > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#46b272] text-white text-[9.5px] font-extrabold tabular-nums">
                            配置中 {placedNum}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
              {displayedCatalog.length === 0 && (
                <p className="text-xs font-bold text-[#8a7763] py-4 text-center">
                  該当する展示品がありません
                </p>
              )}
            </div>
          </div>

          {/* 中央＆右：2D編集 + リアルタイム3Dプレビュー */}
          <div className="flex-1 flex min-w-0 min-h-0">
            {(viewMode === '2d' || viewMode === 'split') && (
              <div className={viewMode === 'split' ? 'w-1/2 border-r-2 border-[#e5d8bc]' : 'w-full'}>
                <Stage2D
                  stageConfig={detailStageConfig}
                  stageGeom={detailStageGeom}
                  items={visibleChildren}
                  selectedId={selectedId}
                  printTitle=""
                  onSelect={setSelectedId}
                  onMoveItem={moveChild}
                  onRotateItem={rotateChild}
                  onDuplicateItem={duplicateChild}
                  onDeleteItem={deleteChild}
                  onCycleLabel={cycleLabel}
                  onChangeColor={(id, color) => updateChild(id, { color })}
                  onChangeTextColor={(id, textColor) => updateChild(id, { textColor })}
                  onOpenDetail={() => {}}
                  isDetailMode
                  detailBgColor={parentItem.color}
                />
              </div>
            )}
            {(viewMode === '3d' || viewMode === 'split') && (
              <div className={viewMode === 'split' ? 'w-1/2' : 'w-full'}>
                <Viewport3D
                  stageGeom={detailStageGeom}
                  items={[]}
                  selectedId={null}
                  onSelect={() => {}}
                  focusSingleItem={previewParent}
                />
              </div>
            )}
          </div>
        </div>

        {/* 下部：選択中の小物プロパティ編集バー（段移動・本体色・ラベル色・名称・サイズ） */}
        {selectedChild && (
          <div className="px-4 py-2.5 bg-[#fffdf5] border-t-2 border-[#e9dec6] flex flex-wrap items-center gap-3 text-xs">
            <span className="px-2.5 py-0.5 rounded-full bg-[#46b272] text-white text-[10.5px] font-extrabold shrink-0">
              選択中
            </span>
            <input
              type="text"
              value={selectedChild.name}
              onChange={(e) => updateChild(selectedChild.id, { name: e.target.value })}
              className="px-2.5 py-1 text-xs font-extrabold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl w-44"
            />
            {isShelf && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-[#7c6855]">配置段</span>
                <select
                  value={Math.max(0, Math.min(shelfTiers.length - 1, selectedChild.shelfLevel ?? 0))}
                  onChange={(e) => {
                    const nextLv = parseInt(e.target.value, 10);
                    if (selectedChild.groupId) {
                      setChildren((prev) =>
                        prev.map((c) =>
                          c.groupId === selectedChild.groupId ? { ...c, shelfLevel: nextLv } : c
                        )
                      );
                    } else {
                      updateChild(selectedChild.id, { shelfLevel: nextLv });
                    }
                    setActiveLevel(nextLv);
                  }}
                  className="px-2 py-1 text-xs font-extrabold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl text-[#4a3728] cursor-pointer"
                >
                  {shelfTiers.map((t) => (
                    <option key={t.level} value={t.level}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {selectedChild.groupId && (
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#e3f5e9] text-[#287c4b] text-[10.5px] font-extrabold">
                  <Link2 className="w-3 h-3" />
                  名札とグループ連動中
                </span>
                <button
                  type="button"
                  onClick={() => ungroupChild(selectedChild.groupId!)}
                  className="ac-btn px-2 py-0.5 rounded-full bg-[#f5eed8] hover:bg-[#eadcb8] text-[#6e563f] text-[10.5px] font-extrabold flex items-center gap-1 cursor-pointer"
                  title="名札と切り離して個別に移動・削除できるようにします"
                >
                  <Unlink2 className="w-3 h-3" />
                  解除
                </button>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-[#7c6855]">本体色</span>
              <input
                type="color"
                value={selectedChild.color}
                onChange={(e) => updateChild(selectedChild.id, { color: e.target.value })}
                className="w-7 h-6 rounded border border-[#d4c3a0] cursor-pointer bg-transparent"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-[#7c6855]">ラベル色</span>
              <input
                type="color"
                value={selectedChild.textColor || '#222222'}
                onChange={(e) => updateChild(selectedChild.id, { textColor: e.target.value })}
                className="w-7 h-6 rounded border border-[#d4c3a0] cursor-pointer bg-transparent"
              />
            </div>
            <div className="flex items-center gap-1 text-[11px] font-bold text-[#7c6855]">
              <span>W</span>
              <input
                type="number"
                min={1}
                value={Math.round(selectedChild.w)}
                onChange={(e) =>
                  updateChild(selectedChild.id, { w: Math.max(1, parseInt(e.target.value, 10) || 1) })
                }
                className="w-12 px-1.5 py-0.5 bg-[#f9f5e6] border border-[#dfd1b2] rounded-lg tabular-nums text-center font-extrabold text-[#4a3728]"
              />
              <span>D</span>
              <input
                type="number"
                min={1}
                value={Math.round(selectedChild.h)}
                onChange={(e) =>
                  updateChild(selectedChild.id, { h: Math.max(1, parseInt(e.target.value, 10) || 1) })
                }
                className="w-12 px-1.5 py-0.5 bg-[#f9f5e6] border border-[#dfd1b2] rounded-lg tabular-nums text-center font-extrabold text-[#4a3728]"
              />
              <span>H</span>
              <input
                type="number"
                min={1}
                value={Math.round(selectedChild.z)}
                onChange={(e) =>
                  updateChild(selectedChild.id, { z: Math.max(1, parseInt(e.target.value, 10) || 1) })
                }
                className="w-12 px-1.5 py-0.5 bg-[#f9f5e6] border border-[#dfd1b2] rounded-lg tabular-nums text-center font-extrabold text-[#4a3728]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
