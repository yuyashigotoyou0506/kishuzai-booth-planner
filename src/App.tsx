import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Leaf, X } from 'lucide-react';
import {
  DEFAULT_CATALOG,
  DEFAULT_STAGE,
  SAMPLE_LAYOUT_ITEMS,
} from './data/defaultCatalog';
import {
  CatalogItem,
  DEFAULT_WOOD_COLOR,
  PlacedItem,
  PrintMeta,
  ProjectData,
  StageConfig,
  ViewMode,
} from './types/layout';
import {
  CIRCLE_NUMBERS,
  computeStageGeometry,
  isItemOutOfBounds,
  normalizeZoneNames,
} from './utils/geometry';
import {
  downloadProjectJSON,
  exportCatalogCSV,
  exportItemsCSV,
  exportItemsPDFWindow,
  parseCatalogCSV,
  readCsvFileSmart,
} from './utils/io';
import { HeaderBar } from './components/HeaderBar';
import { LeftSidebar } from './components/LeftSidebar';
import { Stage2D } from './components/Stage2D';
import { Viewport3D } from './components/Viewport3D';
import { RightInspector } from './components/RightInspector';
import { DetailModal } from './components/DetailModal';
import { ConfirmClearModal, ExportModal, PlacementOptionModal, PrintModal } from './components/Modals';
import { SetupWizardModal } from './components/SetupWizardModal';

const STORAGE_KEY_STATE = 'kishuzai_planner_state_v1';

interface SavedState {
  stage: StageConfig;
  items: PlacedItem[];
  catalog: CatalogItem[];
  printMeta: PrintMeta;
}

function mergeDefaultCatalog(saved: CatalogItem[]): CatalogItem[] {
  const synced = saved.map((c) => {
    if (c.id === 'cat-1786519549122' && c.z === 100) {
      return { ...c, z: 80 };
    }
    return c;
  });
  const existingIds = new Set(synced.map((c) => c.id));
  const existingNames = new Set(synced.map((c) => c.name));
  const added = DEFAULT_CATALOG.filter(
    (item) => !existingIds.has(item.id) && !existingNames.has(item.name)
  );
  return added.length > 0 ? [...synced, ...added] : synced;
}

function loadInitialState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STATE);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.stage && Array.isArray(parsed.items)) {
        return {
          stage: parsed.stage,
          items: parsed.items,
          catalog:
            Array.isArray(parsed.catalog) && parsed.catalog.length > 0
              ? mergeDefaultCatalog(parsed.catalog)
              : DEFAULT_CATALOG,
          printMeta: parsed.printMeta || {
            year: '令和8年度',
            startDate: '',
            endDate: '',
            eventName: '紀州材PR展示会',
          },
        };
      }
    }
  } catch {
    // 読込失敗時は初期デモ状態へフォールバック
  }
  return {
    stage: DEFAULT_STAGE,
    items: [],
    catalog: DEFAULT_CATALOG,
    printMeta: {
      year: '令和8年度',
      startDate: '',
      endDate: '',
      eventName: '',
    },
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [stageConfig, setStageConfig] = useState<StageConfig>(initial.stage);
  const [items, setItems] = useState<PlacedItem[]>(initial.items);
  const [catalog, setCatalog] = useState<CatalogItem[]>(initial.catalog);
  const [printMeta, setPrintMeta] = useState<PrintMeta>(initial.printMeta);

  // Undo / Redo スタック
  const [past, setPast] = useState<PlacedItem[][]>([]);
  const [future, setFuture] = useState<PlacedItem[][]>([]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [detailTargetId, setDetailTargetId] = useState<string | null>(null);

  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  // 棚の段数選択・壁掛けパネルの上端高さ設定を配置時に行うための一時待機
  const [pendingPlacement, setPendingPlacement] = useState<{
    cat: CatalogItem;
    mode: 'shelf' | 'wall-panel';
  } | null>(null);
  // アプリ起動時は常に初期設定ウィザード（会場サイズ確認→展示会情報→白紙開始）を表示
  const [showSetupWizard, setShowSetupWizard] = useState(true);
  const [wizardCanCancel, setWizardCanCancel] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // PC・iPad両対応：画面幅に応じた左右パネルの開閉＆オーバーレイ判定
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );
  const isCompactViewport = viewportWidth < 1180;
  const isPortraitCompact = viewportWidth < 860;
  const [showLeftPanel, setShowLeftPanel] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true
  );
  const [showRightPanel, setShowRightPanel] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1180 : true
  );

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  }, []);

  // ローカル自動保存
  useEffect(() => {
    try {
      const payload: SavedState = { stage: stageConfig, items, catalog, printMeta };
      localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(payload));
    } catch {
      // 容量超過時は無視
    }
  }, [stageConfig, items, catalog, printMeta]);

  const stageGeom = useMemo(() => computeStageGeometry(stageConfig), [stageConfig]);

  const commitItems = useCallback((updater: (prev: PlacedItem[]) => PlacedItem[]) => {
    setItems((prev) => {
      const next = normalizeZoneNames(updater(prev));
      setPast((p) => [...p.slice(-39), prev]);
      setFuture([]);
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const previous = p[p.length - 1];
      setFuture((f) => [items, ...f.slice(0, 39)]);
      setItems(previous);
      return p.slice(0, -1);
    });
  }, [items]);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setPast((p) => [...p.slice(-39), items]);
      setItems(next);
      return f.slice(1);
    });
  }, [items]);

  // キーボードショートカット
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (detailTargetId) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (!selectedId) return;
      const step = e.shiftKey ? 1 : 10;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        commitItems((prev) => prev.map((it) => (it.id === selectedId ? { ...it, y: it.y - step } : it)));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        commitItems((prev) => prev.map((it) => (it.id === selectedId ? { ...it, y: it.y + step } : it)));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        commitItems((prev) => prev.map((it) => (it.id === selectedId ? { ...it, x: it.x - step } : it)));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        commitItems((prev) => prev.map((it) => (it.id === selectedId ? { ...it, x: it.x + step } : it)));
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        commitItems((prev) =>
          prev.map((it) => (it.id === selectedId ? { ...it, angle: (it.angle + 45) % 360 } : it))
        );
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        commitItems((prev) => prev.filter((it) => it.id !== selectedId));
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, detailTargetId, commitItems, handleUndo, handleRedo]);

  // 実際の配置確定処理
  const placeCatalogItemImmediate = (
    cat: CatalogItem,
    extra?: { shelfLevels?: number; topElevation?: number }
  ) => {
    const x = Math.round((stageGeom.width / 2 - cat.w / 2) / 10) * 10;
    const y = Math.round((stageGeom.height / 2 - cat.h / 2) / 10) * 10;
    const item: PlacedItem = {
      id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      catalogId: cat.id,
      name: cat.name,
      w: cat.w,
      h: cat.h,
      z: cat.z,
      x,
      y,
      angle: 0,
      genre: cat.genre,
      maker: cat.maker,
      material: cat.material,
      color: cat.color || DEFAULT_WOOD_COLOR,
      textColor: '#222222',
      labelState: 'full',
      ...(extra?.shelfLevels !== undefined ? { shelfLevels: extra.shelfLevels } : {}),
      ...(extra?.topElevation !== undefined ? { topElevation: extra.topElevation } : {}),
    };
    commitItems((prev) => [...prev, item]);
    setSelectedId(item.id);
    const suffix =
      extra?.shelfLevels !== undefined
        ? `（${extra.shelfLevels}段）`
        : extra?.topElevation !== undefined
          ? `（上端高さ ${extra.topElevation}cm）`
          : '';
    showToast(`「${cat.name}」${suffix}を配置しました`);
  };

  // カタログから会場中央へ配置（棚は段数選択、壁掛けパネルは上端高さ入力モーダルを表示）
  const addCatalogItemToStage = (cat: CatalogItem) => {
    if (cat.genre === '棚') {
      setPendingPlacement({ cat, mode: 'shelf' });
      return;
    }
    if (cat.genre === 'パネル' && (cat.name.includes('壁掛け') || cat.name.includes('A1'))) {
      setPendingPlacement({ cat, mode: 'wall-panel' });
      return;
    }
    placeCatalogItemImmediate(cat);
  };

  // 障害物・通路の追加
  const handleAddObstacle = ({
    type,
    name,
    w,
    h,
    z,
  }: {
    type: string;
    name: string;
    w: number;
    h: number;
    z: number;
  }) => {
    let color = '#9a9a9a';
    if (type === '通路') color = '#e5e7eb';
    else if (type === 'ガラス（防止柵）') color = '#222222';
    else if (type === '壁') color = '#efefef';

    const item: PlacedItem = {
      id: `obs-${Date.now()}`,
      name,
      w,
      h,
      z,
      x: Math.round((stageGeom.width / 2 - w / 2) / 10) * 10,
      y: Math.round((stageGeom.height / 2 - h / 2) / 10) * 10,
      angle: 0,
      genre: type,
      maker: '',
      material: '',
      color,
      textColor: '#ffffff',
      labelState: 'name_only',
    };
    commitItems((prev) => [...prev, item]);
    setSelectedId(item.id);
  };

  // 区画割の追加
  const handleAddZone = (w: number, h: number) => {
    const existingZones = items.filter((it) => it.genre === '区画').length;
    const num = CIRCLE_NUMBERS[existingZones] || `(${existingZones + 1})`;
    const item: PlacedItem = {
      id: `zone-${Date.now()}`,
      name: `区画 ${num}`,
      w,
      h,
      z: 40,
      x: Math.round((stageGeom.width / 2 - w / 2) / 10) * 10,
      y: Math.round((stageGeom.height / 2 - h / 2) / 10) * 10,
      angle: 0,
      genre: '区画',
      maker: '',
      material: '',
      color: '#3b82f6',
      textColor: '#1e3a5f',
      labelState: 'full',
    };
    commitItems((prev) => [...prev, item]);
    setSelectedId(item.id);
  };

  // 来場者の追加
  const handleAddVisitor = (type: string) => {
    const dims: Record<string, { w: number; h: number; z: number }> = {
      男性: { w: 45, h: 30, z: 170 },
      女性: { w: 40, h: 25, z: 158 },
      こども: { w: 30, h: 20, z: 120 },
      お母さんと赤ちゃん: { w: 45, h: 105, z: 158 },
      お父さんと赤ちゃん: { w: 45, h: 105, z: 170 },
    };
    const d = dims[type] || { w: 45, h: 30, z: 165 };
    const item: PlacedItem = {
      id: `vis-${Date.now()}`,
      name: '来場者',
      w: d.w,
      h: d.h,
      z: d.z,
      x: Math.round((stageGeom.width / 2 - d.w / 2) / 10) * 10,
      y: Math.round((stageGeom.height / 2 - d.h / 2) / 10) * 10,
      angle: 0,
      genre: type,
      maker: '',
      material: '',
      color: '#6b7280',
      textColor: '#222222',
      labelState: 'name_only',
    };
    commitItems((prev) => [...prev, item]);
    setSelectedId(item.id);
  };

  // ドラッグ移動（commit=falseの間は履歴を増やさずスムーズ移動）
  const dragOrigItemsRef = React.useRef<PlacedItem[] | null>(null);
  const handleMoveItem = (id: string, x: number, y: number, commit = false) => {
    if (!commit) {
      if (!dragOrigItemsRef.current) dragOrigItemsRef.current = items;
      setItems((prev) => prev.map((it) => (it.id === id ? { ...it, x, y } : it)));
    } else {
      const snapBefore = dragOrigItemsRef.current;
      dragOrigItemsRef.current = null;
      if (snapBefore) {
        setPast((p) => [...p.slice(-39), snapBefore]);
        setFuture([]);
      }
      setItems((prev) => prev.map((it) => (it.id === id ? { ...it, x, y } : it)));
    }
  };

  const handleUpdateItem = (id: string, patch: Partial<PlacedItem>) => {
    commitItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const handleBulkChangeColor = (color: string) => {
    commitItems((prev) =>
      prev.map((it) => ({
        ...it,
        color,
        children: it.children?.map((c) => ({ ...c, color })),
      }))
    );
    showToast('全オブジェクトの本体色を変更しました');
  };

  const handleBulkChangeTextColor = (textColor: string) => {
    commitItems((prev) =>
      prev.map((it) => ({
        ...it,
        textColor,
        children: it.children?.map((c) => ({ ...c, textColor })),
      }))
    );
    showToast('全オブジェクトのラベル色を変更しました');
  };

  const handleRotateItem = (id: string, delta: number) => {
    commitItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, angle: (it.angle + delta) % 360 } : it))
    );
  };

  const handleDuplicateItem = (id: string) => {
    const src = items.find((it) => it.id === id);
    if (!src) return;
    const copy: PlacedItem = {
      ...JSON.parse(JSON.stringify(src)),
      id: `dup-${Date.now()}`,
      x: src.x + 20,
      y: src.y + 20,
    };
    commitItems((prev) => [...prev, copy]);
    setSelectedId(copy.id);
  };

  const handleDeleteItem = (id: string) => {
    commitItems((prev) => prev.filter((it) => it.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleCycleLabel = (id: string) => {
    commitItems((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it;
        const next =
          it.labelState === 'full'
            ? 'name_only'
            : it.labelState === 'name_only'
              ? 'hidden'
              : 'full';
        return { ...it, labelState: next };
      })
    );
  };

  // カタログ操作
  const handleRegisterCatalogItem = (item: Omit<CatalogItem, 'id'>) => {
    const created: CatalogItem = { ...item, id: `custom-${Date.now()}` };
    setCatalog((prev) => [created, ...prev]);
    showToast(`「${created.name}」をカタログに追加しました`);
  };

  const handleDeleteCatalogItem = (id: string) => {
    setCatalog((prev) => prev.filter((c) => c.id !== id));
  };

  const handleImportCsv = async (file: File) => {
    try {
      const text = await readCsvFileSmart(file);
      const { nextCatalog, addedCount, updatedCount, skippedCount } = parseCatalogCSV(
        text,
        catalog
      );
      if (addedCount > 0 || updatedCount > 0) {
        setCatalog(nextCatalog);
        const parts: string[] = [];
        if (addedCount > 0) parts.push(`${addedCount}件追加`);
        if (updatedCount > 0) parts.push(`${updatedCount}件更新`);
        if (skippedCount > 0) parts.push(`変更なし ${skippedCount}件`);
        showToast(`CSV取込完了（${parts.join(' ／ ')}）`);
      } else {
        showToast('新規追加・変更のあるデータはありませんでした');
      }
    } catch {
      showToast('CSVの読み込みに失敗しました');
    }
  };

  const handleExportCatalogCsv = () => {
    exportCatalogCSV(catalog, 'kishuzai_catalog_master.csv');
    showToast(`カタログ全${catalog.length}品目をCSV出力しました`);
  };

  // JSON保存・読込
  const handleSaveProject = () => {
    const titlePart = printMeta.eventName || 'kishuzai-layout';
    const data: ProjectData = {
      version: 1,
      exportedAt: new Date().toISOString(),
      stage: stageConfig,
      items,
      catalog,
      printMeta,
    };
    downloadProjectJSON(data, `${titlePart}.json`);
    showToast('プロジェクトをJSON形式で保存しました');
  };

  const handleLoadProject = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as ProjectData;
      if (!parsed.stage || !Array.isArray(parsed.items)) {
        showToast('レイアウトJSONの形式が正しくありません');
        return;
      }
      setStageConfig(parsed.stage);
      commitItems(() => parsed.items);
      if (Array.isArray(parsed.catalog) && parsed.catalog.length > 0) {
        setCatalog(parsed.catalog);
      }
      if (parsed.printMeta) setPrintMeta(parsed.printMeta);
      setSelectedId(null);
      setShowSetupWizard(false);
      showToast(`「${file.name}」を読み込みました`);
    } catch {
      showToast('ファイルの読み込みに失敗しました');
    }
  };

  // 新規作成ウィザード完了：指定会場サイズ＋展示会情報＋白紙（配置0点）で開始
  const handleCompleteNewWizard = (nextStage: StageConfig, nextMeta: PrintMeta) => {
    setStageConfig(nextStage);
    setPrintMeta(nextMeta);
    setItems([]);
    setPast([]);
    setFuture([]);
    setSelectedId(null);
    setShowSetupWizard(false);
    setWizardCanCancel(true);
    const label = nextMeta.eventName.trim()
      ? `「${nextMeta.eventName.trim()}」の白紙レイアウトを作成しました`
      : '新しい白紙レイアウトを作成しました';
    showToast(label);
  };

  // 印刷実行
  const printTitle = useMemo(() => {
    const parts = [
      printMeta.year,
      printMeta.startDate && printMeta.endDate
        ? `${printMeta.startDate}〜${printMeta.endDate}`
        : printMeta.startDate || printMeta.endDate,
      printMeta.eventName,
    ].filter(Boolean);
    return parts.length > 0 ? parts.join('　') : '紀州材PRブース レイアウト案';
  }, [printMeta]);

  const executePrint = () => {
    // 2D図面が印刷対象なので、3D単体モードなら一時的に2D表示へ
    if (viewMode === '3d') setViewMode('2d');
    const scaleW = 940 / stageGeom.width;
    const scaleH = 540 / stageGeom.height;
    const scale = Math.min(scaleW, scaleH, 2.2);
    document.documentElement.style.setProperty('--print-scale', String(scale));
    setSelectedId(null);
    setShowPrintModal(false);
    setTimeout(() => window.print(), 150);
  };

  const selectedItem = useMemo(
    () => items.find((it) => it.id === selectedId) ?? null,
    [items, selectedId]
  );

  const detailParent = useMemo(
    () => items.find((it) => it.id === detailTargetId) ?? null,
    [items, detailTargetId]
  );

  const zakkaCatalog = useMemo(
    () => catalog.filter((c) => c.genre === '雑貨'),
    [catalog]
  );

  const outOfBoundsCount = useMemo(
    () => items.filter((it) => isItemOutOfBounds(it, stageGeom)).length,
    [items, stageGeom]
  );

  return (
    <div className="h-screen supports-[height:100dvh]:h-dvh w-screen flex flex-col overflow-hidden bg-[#f8f4e3]">
      <HeaderBar
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        outOfBoundsCount={outOfBoundsCount}
        totalItemsCount={items.length}
        stageAreaSqm={stageGeom.areaSqm}
        eventTitle={printMeta.eventName.trim() ? printTitle : undefined}
        onOpenNewWizard={() => {
          setWizardCanCancel(true);
          setShowSetupWizard(true);
        }}
        onSaveProject={handleSaveProject}
        onLoadProject={handleLoadProject}
        onOpenExport={() => setShowExportModal(true)}
        onOpenPrint={() => setShowPrintModal(true)}
        onLoadSample={() => {
          setStageConfig(DEFAULT_STAGE);
          commitItems(() => JSON.parse(JSON.stringify(SAMPLE_LAYOUT_ITEMS)));
          setSelectedId(null);
          showToast('デモレイアウトを読み込みました');
        }}
        onRequestClear={() => setShowClearModal(true)}
        showLeftPanel={showLeftPanel}
        showRightPanel={showRightPanel}
        onToggleLeftPanel={() =>
          setShowLeftPanel((v) => {
            const next = !v;
            if (next && isCompactViewport) setShowRightPanel(false);
            return next;
          })
        }
        onToggleRightPanel={() =>
          setShowRightPanel((v) => {
            const next = !v;
            if (next && isCompactViewport) setShowLeftPanel(false);
            return next;
          })
        }
      />

      <main className="relative flex-1 flex min-h-0 overflow-hidden">
        {/* 狭幅（iPad等）でドロワー展開時の半透明バックドロップ */}
        {isCompactViewport && (showLeftPanel || showRightPanel) && (
          <div
            onClick={() => {
              setShowLeftPanel(false);
              setShowRightPanel(false);
            }}
            className="absolute inset-0 bg-[#4a3728]/25 backdrop-blur-[1px] z-30 no-print"
          />
        )}

        {/* 左サイドバー（PCでは横並び、iPad狭幅ではオーバーレイ引き出し） */}
        {showLeftPanel && (
          <div
            className={
              isCompactViewport
                ? 'absolute left-0 top-0 bottom-0 z-40 flex shadow-2xl no-print'
                : 'flex shrink-0 h-full no-print'
            }
          >
            <LeftSidebar
              stageConfig={stageConfig}
              onChangeStage={setStageConfig}
              catalog={catalog}
              placedItems={items}
              onAddCatalogItemToStage={(item) => {
                addCatalogItemToStage(item);
                if (isPortraitCompact) setShowLeftPanel(false);
              }}
              onRegisterCatalogItem={handleRegisterCatalogItem}
              onDeleteCatalogItem={handleDeleteCatalogItem}
              onImportCsv={handleImportCsv}
              onExportCatalogCsv={handleExportCatalogCsv}
              onAddObstacle={handleAddObstacle}
              onAddZone={handleAddZone}
              onAddVisitor={handleAddVisitor}
            />
            {isCompactViewport && (
              <button
                type="button"
                onClick={() => setShowLeftPanel(false)}
                className="self-start mt-3 -ml-3 z-50 w-8 h-8 rounded-full bg-[#fffdf5] border-2 border-[#e5d8bc] shadow-md flex items-center justify-center text-[#6e563f] hover:bg-[#f3ecd8] cursor-pointer"
                title="左パネルを閉じる"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* 中央ワークスペース（2D / 分割 / 3D） */}
        <div
          className={`relative flex-1 flex min-w-0 min-h-0 ${
            viewMode === 'split' && isPortraitCompact ? 'flex-col' : 'flex-row'
          }`}
        >
          {/* パネルが閉じている時の可愛い引き出しつまみボタン（左右端） */}
          {!showLeftPanel && (
            <button
              type="button"
              onClick={() => {
                setShowLeftPanel(true);
                if (isCompactViewport) setShowRightPanel(false);
              }}
              className={`absolute left-0 ${
                viewMode === 'split' && isPortraitCompact ? 'top-[28%]' : 'top-1/2 -translate-y-1/2'
              } z-30 bg-[#fffdf5]/95 border-y-2 border-r-2 border-[#e5d8bc] rounded-r-2xl px-1.5 py-3 shadow-md text-[#287c4b] hover:bg-[#e3f5e9] flex flex-col items-center gap-1 cursor-pointer no-print`}
              title="展示品・会場パネルを開く"
            >
              <ChevronRight className="w-4 h-4" />
              <span className="text-[10px] font-extrabold [writing-mode:vertical-rl]">展示品</span>
            </button>
          )}
          {!showRightPanel && (
            <button
              type="button"
              onClick={() => {
                setShowRightPanel(true);
                if (isCompactViewport) setShowLeftPanel(false);
              }}
              className={`absolute right-0 top-1/2 -translate-y-1/2 z-30 border-y-2 border-l-2 rounded-l-2xl px-1.5 py-3 shadow-md flex flex-col items-center gap-1 cursor-pointer no-print ${
                selectedItem
                  ? 'bg-[#fbf0d1] border-[#e2c278] text-[#8c5a18]'
                  : 'bg-[#fffdf5]/95 border-[#e5d8bc] text-[#6e563f] hover:bg-[#f3ecd8]'
              }`}
              title="編集・色パネルを開く"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="text-[10px] font-extrabold [writing-mode:vertical-rl]">
                {selectedItem ? '編集' : '詳細'}
              </span>
            </button>
          )}

          {(viewMode === '2d' || viewMode === 'split') && (
            <div
              className={
                viewMode === 'split'
                  ? isPortraitCompact
                    ? 'w-full h-1/2 border-b-[3px] border-[#e5d8bc] min-h-0'
                    : 'w-1/2 h-full border-r-[3px] border-[#e5d8bc] min-w-0'
                  : 'w-full h-full min-w-0'
              }
            >
              <Stage2D
                stageConfig={stageConfig}
                stageGeom={stageGeom}
                items={items}
                selectedId={selectedId}
                printTitle={printTitle}
                onSelect={setSelectedId}
                onMoveItem={handleMoveItem}
                onRotateItem={handleRotateItem}
                onDuplicateItem={handleDuplicateItem}
                onDeleteItem={handleDeleteItem}
                onCycleLabel={handleCycleLabel}
                onChangeColor={(id, color) => handleUpdateItem(id, { color })}
                onChangeTextColor={(id, textColor) => handleUpdateItem(id, { textColor })}
                onOpenDetail={(id) => setDetailTargetId(id)}
              />
            </div>
          )}

          {(viewMode === '3d' || viewMode === 'split') && (
            <div
              className={
                viewMode === 'split'
                  ? isPortraitCompact
                    ? 'w-full h-1/2 min-h-0 no-print'
                    : 'w-1/2 h-full min-w-0 no-print'
                  : 'w-full h-full min-w-0 no-print'
              }
            >
              <Viewport3D
                stageGeom={stageGeom}
                items={items}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </div>
          )}
        </div>

        {/* 右インスペクター（PCでは横並び、iPad狭幅ではオーバーレイ引き出し） */}
        {showRightPanel && (
          <div
            className={
              isCompactViewport
                ? 'absolute right-0 top-0 bottom-0 z-40 flex shadow-2xl no-print'
                : 'flex shrink-0 h-full no-print'
            }
          >
            {isCompactViewport && (
              <button
                type="button"
                onClick={() => setShowRightPanel(false)}
                className="self-start mt-3 -mr-3 z-50 w-8 h-8 rounded-full bg-[#fffdf5] border-2 border-[#e5d8bc] shadow-md flex items-center justify-center text-[#6e563f] hover:bg-[#f3ecd8] cursor-pointer"
                title="右パネルを閉じる"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <RightInspector
              item={selectedItem}
              totalItemCount={items.length}
              onUpdate={handleUpdateItem}
              onDuplicate={handleDuplicateItem}
              onDelete={handleDeleteItem}
              onOpenDetail={(id) => setDetailTargetId(id)}
              onBulkChangeColor={handleBulkChangeColor}
              onBulkChangeTextColor={handleBulkChangeTextColor}
            />
          </div>
        )}
      </main>

      {/* 天板・棚の各段 詳細レイアウトモーダル */}
      {detailParent && (
        <DetailModal
          parentItem={detailParent}
          zakkaCatalog={zakkaCatalog}
          allCatalog={catalog}
          onSave={(nextChildren, nextShelfLevels) => {
            handleUpdateItem(detailParent.id, {
              children: nextChildren,
              ...(nextShelfLevels !== undefined ? { shelfLevels: nextShelfLevels } : {}),
            });
            setDetailTargetId(null);
            showToast(
              `「${detailParent.name}」の${detailParent.genre === '棚' ? '各段' : '天板'}レイアウトを保存しました`
            );
          }}
          onClose={() => setDetailTargetId(null)}
        />
      )}

      {/* 棚の段数選択／壁掛けパネル高さ入力モーダル */}
      {pendingPlacement && (
        <PlacementOptionModal
          item={pendingPlacement.cat}
          mode={pendingPlacement.mode}
          onConfirm={(opts) => {
            placeCatalogItemImmediate(pendingPlacement.cat, opts);
            setPendingPlacement(null);
          }}
          onClose={() => setPendingPlacement(null)}
        />
      )}

      {/* 各種モーダル */}
      {showPrintModal && (
        <PrintModal
          meta={printMeta}
          onChangeMeta={setPrintMeta}
          onExecute={executePrint}
          onClose={() => setShowPrintModal(false)}
        />
      )}

      {showExportModal && (
        <ExportModal
          onExportCsv={() => {
            if (!exportItemsCSV(items)) showToast('配置されたアイテムがありません');
            setShowExportModal(false);
          }}
          onExportPdf={() => {
            if (!exportItemsPDFWindow(items, `${printTitle} — 配置一覧`)) {
              showToast('配置されたアイテムがありません');
            }
            setShowExportModal(false);
          }}
          onClose={() => setShowExportModal(false)}
        />
      )}

      {showClearModal && (
        <ConfirmClearModal
          onConfirm={() => {
            commitItems(() => []);
            setSelectedId(null);
            setShowClearModal(false);
            showToast('配置をクリアしました');
          }}
          onClose={() => setShowClearModal(false)}
        />
      )}

      {/* 起動時・新規作成時の2ステップ初期設定ウィザード */}
      {showSetupWizard && (
        <SetupWizardModal
          initialStage={stageConfig}
          initialPrintMeta={printMeta}
          savedItemCount={items.length}
          savedEventName={printMeta.eventName}
          canCancel={wizardCanCancel}
          onCompleteNew={handleCompleteNewWizard}
          onResumePrevious={
            items.length > 0
              ? () => {
                  setShowSetupWizard(false);
                  setWizardCanCancel(true);
                  showToast('前回のレイアウトを再開しました');
                }
              : undefined
          }
          onLoadProjectFile={handleLoadProject}
          onCancel={() => setShowSetupWizard(false)}
        />
      )}

      {/* あつ森風ふきだしトースト通知 */}
      {toast && (
        <div className="fixed bottom-14 left-1/2 -translate-x-1/2 z-50 no-print pointer-events-none">
          <div className="animate-ac-pop relative bg-[#fffdf5] text-[#4a3728] text-xs font-extrabold px-6 py-3 rounded-[24px] shadow-xl border-[3px] border-[#e2d5b8] min-w-[260px] text-center">
            <span className="absolute -top-3 left-5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#46b272] text-white text-[10px] font-extrabold shadow-xs">
              <Leaf className="w-3 h-3" />
              おしらせ
            </span>
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}
