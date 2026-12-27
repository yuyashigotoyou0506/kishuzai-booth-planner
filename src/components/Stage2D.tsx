import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Eye,
  Maximize2,
  RotateCw,
  Search,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BOTTOM_LAYER_GENRES,
  CONTAINER_GENRES,
  OBSTACLE_GENRES,
  PlacedItem,
  StageConfig,
  VISITOR_GENRES,
} from '../types/layout';
import {
  computeZoneClip,
  isItemOutOfBounds,
  StageGeometry,
} from '../utils/geometry';
import { ItemPlanSvg } from '../utils/itemIcons';

interface Stage2DProps {
  stageConfig: StageConfig;
  stageGeom: StageGeometry;
  items: PlacedItem[];
  selectedId: string | null;
  printTitle: string;
  onSelect: (id: string | null) => void;
  onMoveItem: (id: string, x: number, y: number, commit?: boolean) => void;
  onRotateItem: (id: string, deltaDeg: number) => void;
  onDuplicateItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onCycleLabel: (id: string) => void;
  onChangeColor: (id: string, color: string) => void;
  onChangeTextColor: (id: string, textColor: string) => void;
  onOpenDetail: (id: string) => void;
  /** 天板詳細レイアウトモード用 */
  isDetailMode?: boolean;
  detailBgColor?: string;
}

export const Stage2D: React.FC<Stage2DProps> = ({
  stageConfig,
  stageGeom,
  items,
  selectedId,
  printTitle,
  onSelect,
  onMoveItem,
  onRotateItem,
  onDuplicateItem,
  onDeleteItem,
  onCycleLabel,
  onChangeColor,
  onChangeTextColor,
  onOpenDetail,
  isDetailMode = false,
  detailBgColor,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(isDetailMode ? 2 : 0.7);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [isPanning, setIsPanning] = useState(false);

  const minZoom = isDetailMode ? 0.5 : 0.2;
  const maxZoom = isDetailMode ? 10 : 4;

  const userZoomedRef = useRef(false);
  const lastOuterSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const panStateRef = useRef<{
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
    moved: boolean;
  } | null>(null);

  const dragStateRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  const pinchStateRef = useRef<{
    startDist: number;
    startZoom: number;
  } | null>(null);

  const snapStep = isDetailMode ? (snapEnabled ? 2 : 1) : snapEnabled ? 10 : 1;

  // 画面幅に合わせて自動フィット
  const fitToView = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const padX = isDetailMode ? 110 : 100;
    const padY = isDetailMode ? 110 : 120;
    const availW = Math.max(180, el.offsetWidth - padX);
    const availH = Math.max(180, el.offsetHeight - padY);
    const scale = Math.min(availW / stageGeom.width, availH / stageGeom.height);
    const clamped = Math.min(Math.max(scale, minZoom), isDetailMode ? 6.5 : 2.2);
    userZoomedRef.current = false;
    setZoom(Number(clamped.toFixed(2)));
  }, [stageGeom.width, stageGeom.height, isDetailMode, minZoom]);

  // 会場サイズ変更時はフィット
  useEffect(() => {
    fitToView();
  }, [fitToView]);

  // コンテナ外側サイズが大きく変わった時（2D↔2D+3D切替など）だけ自動フィット
  // ※ スクロールバー出現による微小変化では絶対にズームをリセットしない
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    lastOuterSizeRef.current = { w: el.offsetWidth, h: el.offsetHeight };
    const ro = new ResizeObserver(() => {
      const nw = el.offsetWidth;
      const nh = el.offsetHeight;
      const prev = lastOuterSizeRef.current;
      if (Math.abs(nw - prev.w) > 24 || Math.abs(nh - prev.h) > 24) {
        lastOuterSizeRef.current = { w: nw, h: nh };
        if (!userZoomedRef.current) {
          fitToView();
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fitToView]);

  // ネイティブ wheel リスナー（PC）＋ 2本指ピンチズーム（iPad・タブレット）
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      userZoomedRef.current = true;
      setZoom((prev) => {
        const next = Math.min(Math.max(prev * factor, minZoom), maxZoom);
        return Number(next.toFixed(2));
      });
    };

    const getTouchDist = (t1: Touch, t2: Touch) =>
      Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        // ピンチ開始時は単指パン・ドラッグをキャンセルして誤移動を防止
        panStateRef.current = null;
        dragStateRef.current = null;
        setIsPanning(false);
        pinchStateRef.current = {
          startDist: Math.max(10, getTouchDist(e.touches[0], e.touches[1])),
          startZoom: zoomRef.current,
        };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchStateRef.current) {
        e.preventDefault();
        const dist = getTouchDist(e.touches[0], e.touches[1]);
        const ratio = dist / pinchStateRef.current.startDist;
        userZoomedRef.current = true;
        const next = Math.min(
          Math.max(pinchStateRef.current.startZoom * ratio, minZoom),
          maxZoom
        );
        setZoom(Number(next.toFixed(2)));
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        pinchStateRef.current = null;
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: false });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd);
    el.addEventListener('touchcancel', onTouchEnd);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [minZoom, maxZoom]);

  const applyZoomDelta = (delta: number) => {
    userZoomedRef.current = true;
    setZoom((prev) => {
      const next = Math.min(Math.max(prev + delta, minZoom), maxZoom);
      return Number(next.toFixed(2));
    });
  };

  // 背景ドラッグでのパン（スクロール移動）
  const handleBgPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('[data-stage-item="true"]')) return;
    if ((e.target as HTMLElement).closest('[data-stage-ui="true"]')) return;
    const el = containerRef.current;
    if (!el) return;
    panStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: el.scrollLeft,
      scrollTop: el.scrollTop,
      moved: false,
    };
    setIsPanning(true);
  };

  const handleBgPointerMove = (e: React.PointerEvent) => {
    const pan = panStateRef.current;
    const el = containerRef.current;
    if (!pan || !el) return;
    const dx = e.clientX - pan.startX;
    const dy = e.clientY - pan.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) pan.moved = true;
    el.scrollLeft = pan.scrollLeft - dx;
    el.scrollTop = pan.scrollTop - dy;
  };

  const handleBgPointerUp = () => {
    const pan = panStateRef.current;
    panStateRef.current = null;
    setIsPanning(false);
    if (pan && !pan.moved) {
      onSelect(null);
    }
  };

  // アイテムのドラッグ移動
  const handleItemPointerDown = (e: React.PointerEvent, item: PlacedItem) => {
    if ((e.target as HTMLElement).closest('[data-item-toolbar="true"]')) return;
    e.stopPropagation();
    onSelect(item.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragStateRef.current = {
      id: item.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: item.x,
      origY: item.y,
      moved: false,
    };
  };

  const handleItemPointerMove = (e: React.PointerEvent) => {
    const st = dragStateRef.current;
    if (!st) return;
    const dx = (e.clientX - st.startClientX) / zoom;
    const dy = (e.clientY - st.startClientY) / zoom;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) st.moved = true;
    const nx = Math.round((st.origX + dx) / snapStep) * snapStep;
    const ny = Math.round((st.origY + dy) / snapStep) * snapStep;
    onMoveItem(st.id, nx, ny, false);
  };

  const handleItemPointerUp = (e: React.PointerEvent) => {
    const st = dragStateRef.current;
    if (!st) return;
    const dx = (e.clientX - st.startClientX) / zoom;
    const dy = (e.clientY - st.startClientY) / zoom;
    if (st.moved) {
      const nx = Math.round((st.origX + dx) / snapStep) * snapStep;
      const ny = Math.round((st.origY + dy) / snapStep) * snapStep;
      onMoveItem(st.id, nx, ny, true);
    }
    dragStateRef.current = null;
  };

  // 区画クリップの事前計算
  const zoneClips = useMemo(() => {
    const map = new Map<string, ReturnType<typeof computeZoneClip>>();
    if (isDetailMode) return map;
    for (const it of items) {
      if (it.genre === '区画') {
        map.set(it.id, computeZoneClip(it, items, stageGeom));
      }
    }
    return map;
  }, [items, stageGeom, isDetailMode]);

  // 会場の寸法ラベル位置計算
  const dimLabels = useMemo(() => {
    if (isDetailMode) {
      return [
        { x: stageGeom.width / 2, y: -16, text: `W ${stageGeom.width} cm` },
        { x: -26, y: stageGeom.height / 2, text: `D ${stageGeom.height} cm` },
      ];
    }
    if (stageGeom.circle) {
      return [
        { x: stageGeom.width / 2, y: -22, text: `直径 ${stageConfig.edges[0]} cm` },
      ];
    }
    const labels: { x: number; y: number; text: string }[] = [];
    const pts = stageGeom.points;
    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      const cx = (p1.x + p2.x) / 2;
      const cy = (p1.y + p2.y) / 2;
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy) || 1;
      let nx = dy / len;
      let ny = -dx / len;
      if (nx * (cx - stageGeom.width / 2) + ny * (cy - stageGeom.height / 2) < 0) {
        nx = -nx;
        ny = -ny;
      }
      labels.push({
        x: cx + nx * 24,
        y: cy + ny * 24,
        text: `${stageConfig.edges[i] ?? Math.round(len)} cm`,
      });
    }
    return labels;
  }, [stageGeom, stageConfig, isDetailMode]);

  const pointsAttr = stageGeom.points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div
      ref={containerRef}
      onPointerDown={handleBgPointerDown}
      onPointerMove={handleBgPointerMove}
      onPointerUp={handleBgPointerUp}
      onPointerCancel={handleBgPointerUp}
      onPointerLeave={handleBgPointerUp}
      className={`relative w-full h-full overflow-auto touch-none ac-canvas-bg flex flex-col print-stage-area ${
        isPanning ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* 印刷時のみ表示される図面タイトル */}
      {!isDetailMode && (
        <div className="hidden print-only text-center text-2xl font-bold text-black mb-4 tracking-wide">
          {printTitle || '紀州材PRブース レイアウト案'}
        </div>
      )}

      {/* 左上 2Dズーム・スライダー・スナップコントロール */}
      <div
        data-stage-ui="true"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="sticky top-3 left-3 z-30 self-start ml-3 mt-3 max-w-[calc(100%-24px)] overflow-x-auto flex items-center gap-1 whitespace-nowrap bg-[#fffdf5]/95 backdrop-blur-md px-2.5 py-1.5 rounded-full shadow-md border-2 border-[#e5d8bc] no-print cursor-default"
      >
        <button
          type="button"
          onClick={() => applyZoomDelta(isDetailMode ? -0.35 : -0.15)}
          className="ac-btn p-1.5 rounded-full hover:bg-[#f3ecd8] text-[#4a3728] cursor-pointer"
          title="縮小"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <input
          type="range"
          min={Math.round(minZoom * 100)}
          max={Math.round(maxZoom * 100)}
          step={5}
          value={Math.round(zoom * 100)}
          onChange={(e) => {
            userZoomedRef.current = true;
            setZoom(Number((parseInt(e.target.value, 10) / 100).toFixed(2)));
          }}
          className="w-16 accent-[#46b272] cursor-pointer hidden sm:block"
          title="ズーム倍率"
        />
        <span className="text-xs font-extrabold tabular-nums text-[#4a3728] min-w-[44px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => applyZoomDelta(isDetailMode ? 0.35 : 0.15)}
          className="ac-btn p-1.5 rounded-full hover:bg-[#f3ecd8] text-[#4a3728] cursor-pointer"
          title="拡大"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={fitToView}
          className="ac-btn px-2.5 py-1 rounded-full hover:bg-[#f3ecd8] text-xs font-extrabold text-[#4a3728] flex items-center gap-1 cursor-pointer"
          title="画面に合わせる"
        >
          <Maximize2 className="w-3.5 h-3.5 text-[#be7b3c]" />
          全体
        </button>
        <div className="w-px h-4 bg-[#e5d8bc] mx-0.5" />
        <button
          type="button"
          onClick={() => setSnapEnabled((s) => !s)}
          className={`ac-btn px-2.5 py-1 rounded-full text-xs font-extrabold cursor-pointer transition ${
            snapEnabled
              ? 'bg-[#e3f5e9] text-[#287c4b]'
              : 'text-[#7c6855] hover:bg-[#f3ecd8]'
          }`}
          title="移動時のグリッド吸着を切替"
        >
          スナップ {snapEnabled ? `${isDetailMode ? 2 : 10}cm` : 'OFF'}
        </button>
      </div>

      {/* ステージ中央配置コンテナ */}
      <div className="flex-1 flex items-center justify-center p-14 min-w-max min-h-max">
        <div
          className="relative print-stage-scale-box"
          style={{
            width: stageGeom.width * zoom,
            height: stageGeom.height * zoom,
          }}
        >
          {/* 実際の1cm=1px空間を zoom でスケーリング */}
          <div
            className="relative origin-top-left"
            style={{
              width: stageGeom.width,
              height: stageGeom.height,
              transform: `scale(${zoom})`,
            }}
          >
            {/* 会場（または天板）背景SVG */}
            <svg
              className="absolute inset-0 w-full h-full overflow-visible pointer-events-none drop-shadow-[0_8px_24px_rgba(60,40,20,0.12)]"
              viewBox={`0 0 ${stageGeom.width} ${stageGeom.height}`}
            >
              <defs>
                <pattern
                  id={isDetailMode ? 'grid-detail' : 'grid-main'}
                  width={isDetailMode ? 10 : 50}
                  height={isDetailMode ? 10 : 50}
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d={isDetailMode ? 'M 10 0 L 0 0 0 10' : 'M 50 0 L 0 0 0 50'}
                    fill="none"
                    stroke="rgba(122,75,35,0.09)"
                    strokeWidth={isDetailMode ? 0.5 : 1}
                  />
                </pattern>
                <pattern
                  id="grid-main-major"
                  width="100"
                  height="100"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 100 0 L 0 0 0 100"
                    fill="none"
                    stroke="rgba(122,75,35,0.16)"
                    strokeWidth="1.2"
                  />
                </pattern>
              </defs>

              {stageGeom.circle ? (
                <>
                  <circle
                    cx={stageGeom.circle.cx}
                    cy={stageGeom.circle.cy}
                    r={stageGeom.circle.r}
                    fill={isDetailMode ? detailBgColor || '#e8c396' : '#ffffff'}
                  />
                  <circle
                    cx={stageGeom.circle.cx}
                    cy={stageGeom.circle.cy}
                    r={stageGeom.circle.r}
                    fill={`url(#${isDetailMode ? 'grid-detail' : 'grid-main'})`}
                  />
                  {!isDetailMode && (
                    <circle
                      cx={stageGeom.circle.cx}
                      cy={stageGeom.circle.cy}
                      r={stageGeom.circle.r}
                      fill="url(#grid-main-major)"
                    />
                  )}
                  <circle
                    cx={stageGeom.circle.cx}
                    cy={stageGeom.circle.cy}
                    r={stageGeom.circle.r}
                    fill="none"
                    stroke="#7a4b23"
                    strokeWidth={isDetailMode ? 2 : 4}
                  />
                </>
              ) : (
                <>
                  <polygon
                    points={pointsAttr}
                    fill={isDetailMode ? detailBgColor || '#e8c396' : '#ffffff'}
                  />
                  <polygon
                    points={pointsAttr}
                    fill={`url(#${isDetailMode ? 'grid-detail' : 'grid-main'})`}
                  />
                  {!isDetailMode && (
                    <polygon points={pointsAttr} fill="url(#grid-main-major)" />
                  )}
                  <polygon
                    points={pointsAttr}
                    fill="none"
                    stroke="#7a4b23"
                    strokeWidth={isDetailMode ? 2 : 4}
                    strokeLinejoin="round"
                  />
                </>
              )}
            </svg>

            {/* 寸法ラベル */}
            {dimLabels.map((lbl, idx) => (
              <div
                key={idx}
                className="absolute pointer-events-none whitespace-nowrap bg-[#fffdf5] text-[#4a3728] font-extrabold tabular-nums border-2 border-[#e2d5b8] rounded-full px-2.5 py-0.5 shadow-sm"
                style={{
                  left: lbl.x,
                  top: lbl.y,
                  transform: 'translate(-50%, -50%)',
                  fontSize: isDetailMode ? 9 : 12.5,
                }}
              >
                {lbl.text}
              </div>
            ))}

            {/* 配置アイテム群 */}
            {(() => {
              const selectedGroupId =
                items.find((it) => it.id === selectedId)?.groupId ?? null;
              return items.map((item) => {
              const isSelected = item.id === selectedId;
              const isGroupMate =
                !isSelected && Boolean(selectedGroupId && item.groupId === selectedGroupId);
              const isBottom =
                !isDetailMode &&
                (BOTTOM_LAYER_GENRES as readonly string[]).includes(item.genre);
              const isVisitor = (VISITOR_GENRES as readonly string[]).includes(item.genre);
              const isObs =
                item.genre === '区画' ||
                (OBSTACLE_GENRES as readonly string[]).includes(item.genre);
              const isContainer =
                !isDetailMode &&
                (CONTAINER_GENRES as readonly string[]).includes(item.genre);
              const isRound =
                item.genre === 'ラグ' ||
                item.genre === '柱（円）' ||
                (item.genre === '玩具' && item.name.includes('木の玉プール'));
              const outOfBounds = !isDetailMode && isItemOutOfBounds(item, stageGeom);
              const zoneClip = zoneClips.get(item.id) ?? null;

              const sizeText = (() => {
                if (isVisitor || isDetailMode) return '';
                if (item.genre === '区画' && zoneClip) {
                  return `W=${zoneClip.effW}×D=${zoneClip.effH} (有効${zoneClip.validAreaSqm.toFixed(1)}㎡)`;
                }
                const isWallP =
                  item.genre === 'パネル' &&
                  (item.name.includes('壁掛け') || item.name.includes('A1') || item.topElevation !== undefined);
                if (isWallP) {
                  const topY = item.topElevation ?? 180;
                  return `W=${item.w}×H=${item.z} (上端${topY}cm)`;
                }
                const shelfSuffix =
                  item.genre === '棚'
                    ? ` [${item.shelfLevels ?? (item.name.includes('ハシゴ') ? 3 : 4)}段]`
                    : '';
                return item.z > 0
                  ? `W=${item.w}×D=${item.h}×H=${item.z}${shelfSuffix}`
                  : `W=${item.w}×D=${item.h}${shelfSuffix}`;
              })();

              const textScale = isDetailMode
                ? Math.min(0.65, Math.max(item.w, item.h) / 45 + 0.25)
                : 1;

              const labelColor = item.textColor || (isObs ? '#ffffff' : '#222222');

              return (
                <div
                  key={item.id}
                  data-stage-item="true"
                  onPointerDown={(e) => handleItemPointerDown(e, item)}
                  onPointerMove={handleItemPointerMove}
                  onPointerUp={handleItemPointerUp}
                  onPointerCancel={handleItemPointerUp}
                  onClick={(e) => e.stopPropagation()}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    if (isContainer) onOpenDetail(item.id);
                  }}
                  style={{
                    left: item.x,
                    top: item.y,
                    width: item.w,
                    height: item.h,
                    transform: `rotate(${item.angle}deg)`,
                    zIndex: isSelected ? 200 : isBottom ? 10 : 50,
                    borderRadius: isRound ? '50%' : 3,
                  }}
                  className={`absolute select-none touch-none cursor-grab active:cursor-grabbing transition-shadow ${
                    isSelected
                      ? 'ring-2 ring-[#d9480f] ring-offset-1 shadow-lg'
                      : isGroupMate
                        ? 'ring-2 ring-[#46b272] ring-offset-1 shadow-md'
                        : outOfBounds
                          ? 'ring-2 ring-red-500/80'
                          : 'hover:ring-1 hover:ring-[#7a4b23]/60'
                  }`}
                >
                  {/* 2D平面アイコン */}
                  <div className="absolute inset-0 pointer-events-none opacity-95">
                    <ItemPlanSvg item={item} zoneClip={zoneClip} />
                  </div>

                  {/* はみ出し警告アイコン */}
                  {outOfBounds && (
                    <div
                      className="absolute -top-2.5 -right-2.5 bg-red-600 text-white rounded-full p-0.5 shadow no-print"
                      style={{ transform: `rotate(${-item.angle}deg)` }}
                      title="会場区画からはみ出しています"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                    </div>
                  )}

                  {/* 天板小物バッジ */}
                  {isContainer && item.children && item.children.length > 0 && (
                    <div
                      className="absolute -top-2 -left-2 bg-[#46b272] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow no-print"
                      style={{ transform: `rotate(${-item.angle}deg)` }}
                      title={`天板上に小物が${item.children.length}点配置されています`}
                    >
                      小物 {item.children.length}
                    </div>
                  )}

                  {/* ラベルテキスト（常に水平を維持・全要素にラベル色を反映） */}
                  {item.labelState !== 'hidden' && (
                    <div
                      className="relative z-10 w-full h-full flex flex-col items-center justify-center text-center pointer-events-none leading-tight px-1"
                      style={{
                        transform: `rotate(${-item.angle}deg) scale(${textScale})`,
                      }}
                    >
                      <span
                        className={`font-bold ${isDetailMode ? 'max-w-full truncate' : 'whitespace-nowrap'}`}
                        style={{
                          fontSize: isDetailMode ? 8.5 : 11.5,
                          color: labelColor,
                          textShadow: isObs
                            ? '0 1px 2px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.6)'
                            : '0 1px 2px rgba(255,255,255,0.95), 0 0 3px rgba(255,255,255,0.95)',
                        }}
                      >
                        {isVisitor ? item.genre : item.name}
                      </span>
                      {item.labelState === 'full' && sizeText && (
                        <span
                          className="whitespace-nowrap font-medium mt-0.5"
                          style={{
                            fontSize: 9.5,
                            color: labelColor,
                            opacity: 0.9,
                            textShadow: isObs
                              ? '0 1px 2px rgba(0,0,0,0.8)'
                              : '0 1px 2px rgba(255,255,255,0.95)',
                          }}
                        >
                          {sizeText}
                        </span>
                      )}
                      {item.labelState === 'full' && !isObs && !isVisitor && item.maker && (
                        <span
                          className="whitespace-nowrap font-semibold mt-0.5"
                          style={{
                            fontSize: 9.5,
                            color: labelColor === '#222222' ? '#1e4e79' : labelColor,
                            textShadow: '0 1px 2px rgba(255,255,255,0.95)',
                          }}
                        >
                          {item.maker}
                        </span>
                      )}
                    </div>
                  )}

                  {/* 選択中クイックツールバー（本体色・文字色ピッカー付き） */}
                  {isSelected && (
                    <div
                      data-item-toolbar="true"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute left-1/2 top-1/2 flex items-center gap-1 bg-[#fffdf5]/96 backdrop-blur-md px-2 py-1.5 rounded-full shadow-lg border-2 border-[#e2d5b8] no-print cursor-default"
                      style={{
                        transform: `translate(-50%, -50%) rotate(${-item.angle}deg) translateY(${-(
                          Math.max(item.w, item.h) / 2 +
                          32 / zoom
                        )}px) scale(${1 / zoom})`,
                      }}
                    >
                      <label
                        className="w-6 h-6 rounded-full border-2 border-[#d4c3a0] overflow-hidden cursor-pointer shrink-0 shadow-xs"
                        style={{ backgroundColor: item.color }}
                        title="本体色を変更"
                      >
                        <input
                          type="color"
                          value={item.color}
                          onChange={(e) => onChangeColor(item.id, e.target.value)}
                          className="opacity-0 w-full h-full cursor-pointer"
                        />
                      </label>
                      <label
                        className="w-6 h-6 rounded-full border-2 border-[#d4c3a0] bg-white flex items-center justify-center cursor-pointer shrink-0 shadow-xs text-[11px] font-extrabold relative"
                        style={{ color: labelColor }}
                        title="ラベル文字色を変更"
                      >
                        A
                        <input
                          type="color"
                          value={labelColor}
                          onChange={(e) => onChangeTextColor(item.id, e.target.value)}
                          className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                        />
                      </label>
                      <div className="w-px h-4 bg-[#e5d8bc] mx-0.5" />
                      <button
                        type="button"
                        onClick={() => onRotateItem(item.id, 45)}
                        className="ac-btn p-1.5 rounded-full hover:bg-[#f5e7cf] text-[#8d5420] cursor-pointer"
                        title="45°回転"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateItem(item.id)}
                        className="ac-btn p-1.5 rounded-full hover:bg-[#e5f5fa] text-[#2b88a8] cursor-pointer"
                        title="複製"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onCycleLabel(item.id)}
                        className="ac-btn p-1.5 rounded-full hover:bg-[#f3ecd8] text-[#5c4835] cursor-pointer"
                        title="ラベル表示切替（すべて / 名称 / かくす）"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      {isContainer && (
                        <button
                          type="button"
                          onClick={() => onOpenDetail(item.id)}
                          className="ac-btn ac-btn-leaf px-2.5 py-1 rounded-full text-xs font-extrabold flex items-center gap-1 whitespace-nowrap cursor-pointer"
                          title="天板上の小物詳細レイアウトを開く"
                        >
                          <Search className="w-3 h-3" />
                          天板詳細
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        className="ac-btn p-1.5 rounded-full hover:bg-[#fde8e1] text-[#d95338] cursor-pointer"
                        title="削除"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            });
            })()}
          </div>
        </div>
      </div>

      {/* 下部 操作ヒント */}
      <div
        data-stage-ui="true"
        className="sticky bottom-3 left-3 z-20 self-start ml-3 mb-3 bg-[#fffdf5]/90 backdrop-blur-sm px-3 py-1 rounded-full text-[10.5px] font-bold text-[#6e5a47] shadow-xs border border-[#e5d8bc] pointer-events-none no-print"
      >
        ホイール: ズーム ／ 背景ドラッグ: 移動 ／ アイテムドラッグ: 配置
      </div>
    </div>
  );
};
