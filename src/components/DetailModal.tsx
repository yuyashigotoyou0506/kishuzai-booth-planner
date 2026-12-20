import React, { useMemo, useState } from 'react';
import { Box, Check, Columns2, Layers, Leaf, X } from 'lucide-react';
import { CatalogItem, PlacedItem, ViewMode } from '../types/layout';
import { computeStageGeometry } from '../utils/geometry';
import { Stage2D } from './Stage2D';
import { Viewport3D } from './Viewport3D';
import { ItemIllustration } from './CatalogIllustrations';

interface DetailModalProps {
  parentItem: PlacedItem;
  zakkaCatalog: CatalogItem[];
  onSave: (children: PlacedItem[]) => void;
  onClose: () => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  parentItem,
  zakkaCatalog,
  onSave,
  onClose,
}) => {
  const [children, setChildren] = useState<PlacedItem[]>(() =>
    JSON.parse(JSON.stringify(parentItem.children || []))
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('split');

  const detailStageConfig = useMemo(
    () => ({ shape: 'rect' as const, edges: [parentItem.w, parentItem.h, parentItem.w, parentItem.h] }),
    [parentItem.w, parentItem.h]
  );
  const detailStageGeom = useMemo(
    () => computeStageGeometry(detailStageConfig),
    [detailStageConfig]
  );

  // 3Dプレビュー用のライブ合成親アイテム
  const previewParent: PlacedItem = useMemo(
    () => ({ ...parentItem, children }),
    [parentItem, children]
  );

  const addZakka = (cat: CatalogItem) => {
    const newChild: PlacedItem = {
      id: `zakka-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      catalogId: cat.id,
      name: cat.name,
      w: cat.w,
      h: cat.h,
      z: cat.z,
      x: Math.max(0, Math.round((parentItem.w / 2 - cat.w / 2) / 2) * 2),
      y: Math.max(0, Math.round((parentItem.h / 2 - cat.h / 2) / 2) * 2),
      angle: 0,
      genre: cat.genre,
      maker: cat.maker,
      material: cat.material,
      color: cat.color,
      textColor: '#222222',
      labelState: 'name_only',
    };
    setChildren((prev) => [...prev, newChild]);
    setSelectedId(newChild.id);
  };

  const moveChild = (id: string, x: number, y: number) => {
    setChildren((prev) => prev.map((c) => (c.id === id ? { ...c, x, y } : c)));
  };

  const rotateChild = (id: string, delta: number) => {
    setChildren((prev) =>
      prev.map((c) => (c.id === id ? { ...c, angle: (c.angle + delta) % 360 } : c))
    );
  };

  const duplicateChild = (id: string) => {
    const target = children.find((c) => c.id === id);
    if (!target) return;
    const copy: PlacedItem = {
      ...target,
      id: `zakka-dup-${Date.now()}`,
      x: target.x + 6,
      y: target.y + 6,
    };
    setChildren((prev) => [...prev, copy]);
    setSelectedId(copy.id);
  };

  const deleteChild = (id: string) => {
    setChildren((prev) => prev.filter((c) => c.id !== id));
    if (selectedId === id) setSelectedId(null);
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
    () => children.find((c) => c.id === selectedId) ?? null,
    [children, selectedId]
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#3a2d20]/50 backdrop-blur-xs flex items-center justify-center p-4 no-print">
      <div className="animate-ac-pop bg-[#fffdf5] rounded-3xl shadow-2xl w-[94vw] h-[88vh] max-w-[1380px] flex flex-col overflow-hidden border-[3px] border-[#e2d5b8]">
        {/* モーダルヘッダー */}
        <div className="px-5 py-3 bg-[#fffdf5] border-b-2 border-[#e9dec6] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-[#46b272] border-b-[3px] border-[#2e8953] flex items-center justify-center shrink-0">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold text-[#4a3728] truncate">
                天板 詳細レイアウト — {parentItem.name}
              </h2>
              <p className="text-[11px] font-bold text-[#7c6855] tabular-nums">
                天板サイズ: W{parentItem.w} × D{parentItem.h} cm ／ 配置中の小物: {children.length}点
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
              onClick={() => onSave(children)}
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

        {/* 本体 */}
        <div className="flex-1 flex min-h-0">
          {/* 左：小物（雑貨）一覧 */}
          <div className="w-[268px] border-r-2 border-[#e9dec6] bg-[#f9f5e6] p-3 overflow-y-auto shrink-0 space-y-2.5">
            <div className="text-xs font-extrabold text-[#2e8953]">
              小物（雑貨）カタログ
            </div>
            <p className="text-[11px] font-medium text-[#7c6855] leading-snug">
              タップして天板へ配置。右の3D画面ですぐに立体確認できます。
            </p>
            <div className="space-y-2">
              {zakkaCatalog.map((z) => {
                const placedNum = children.filter(
                  (c) => c.catalogId === z.id || c.name === z.name
                ).length;
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => addZakka(z)}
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
              {zakkaCatalog.length === 0 && (
                <p className="text-xs font-bold text-[#8a7763] py-4">
                  「雑貨」ジャンルのアイテムがありません。左パネルの「登録/CSV」から追加できます。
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
                  items={children}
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

        {/* 下部：選択中の小物プロパティ編集バー（本体色・ラベル色・名称・サイズ） */}
        {selectedChild && (
          <div className="px-4 py-2.5 bg-[#fffdf5] border-t-2 border-[#e9dec6] flex flex-wrap items-center gap-3 text-xs">
            <span className="px-2.5 py-0.5 rounded-full bg-[#46b272] text-white text-[10.5px] font-extrabold shrink-0">
              選択中の小物
            </span>
            <input
              type="text"
              value={selectedChild.name}
              onChange={(e) => updateChild(selectedChild.id, { name: e.target.value })}
              className="px-2.5 py-1 text-xs font-extrabold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl w-44"
            />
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
