import React, { useState } from 'react';
import {
  ArrowUpFromLine,
  Copy,
  Layers,
  Leaf,
  Palette,
  RotateCw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CONTAINER_GENRES, LabelState, PlacedItem } from '../types/layout';
import { getSpecial3DModelNote } from '../utils/io';

const BODY_COLOR_SWATCHES = [
  { hex: '#e8c396', label: 'スギ標準' },
  { hex: '#efd3a8', label: 'ヒノキ淡色' },
  { hex: '#c88c55', label: 'ケヤキ' },
  { hex: '#6e472b', label: 'ウォルナット' },
  { hex: '#8ab88a', label: 'リーフ緑' },
  { hex: '#58a6d8', label: 'スカイ青' },
  { hex: '#ea6f52', label: 'コーラル' },
  { hex: '#ffffff', label: 'ホワイト' },
  { hex: '#444444', label: 'ダークグレー' },
];

const TEXT_COLOR_SWATCHES = [
  { hex: '#222222', label: 'くろ' },
  { hex: '#4a3728', label: 'こげ茶' },
  { hex: '#ffffff', label: 'しろ' },
  { hex: '#1d5fa7', label: 'あお' },
  { hex: '#287c4b', label: 'みどり' },
  { hex: '#c9472a', label: 'あか' },
];

function normalizeHex(val: string | undefined, fallback: string): string {
  if (!val) return fallback;
  if (/^#[0-9a-fA-F]{6}$/.test(val)) return val.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(val)) {
    const r = val[1];
    const g = val[2];
    const b = val[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

interface RightInspectorProps {
  item: PlacedItem | null;
  totalItemCount: number;
  onUpdate: (id: string, patch: Partial<PlacedItem>) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenDetail: (id: string) => void;
  onBulkChangeColor: (color: string) => void;
  onBulkChangeTextColor: (textColor: string) => void;
}

export const RightInspector: React.FC<RightInspectorProps> = ({
  item,
  totalItemCount,
  onUpdate,
  onDuplicate,
  onDelete,
  onOpenDetail,
  onBulkChangeColor,
  onBulkChangeTextColor,
}) => {
  const [bulkBodyColor, setBulkBodyColor] = useState('#e8c396');
  const [bulkTextColor, setBulkTextColor] = useState('#222222');

  if (!item) {
    return (
      <aside className="w-[252px] bg-[#f9f5e6] border-l-[3px] border-[#e5d8bc] p-3.5 flex flex-col justify-start gap-3 overflow-y-auto shrink-0 no-print">
        <div className="ac-card p-4 text-center space-y-2">
          <div className="w-11 h-11 rounded-2xl bg-[#e3f5e9] text-[#46b272] flex items-center justify-center mx-auto">
            <Leaf className="w-6 h-6" />
          </div>
          <div className="text-xs font-extrabold text-[#4a3728]">
            展示品を選んでみよう
          </div>
          <p className="text-[11px] font-medium text-[#7c6855] leading-relaxed">
            2D図面や3Dビュー上の展示品をクリックすると、サイズ・向き・色・ラベル色・天板の小物を編集できます。
          </p>
        </div>

        {/* 全オブジェクト一括カラー変更 */}
        {totalItemCount > 0 && (
          <div className="ac-card p-3.5 space-y-2.5">
            <div className="text-[11px] font-extrabold text-[#2e8953] flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5" />
              全オブジェクト一括カラー変更
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#6e5a47]">本体色</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={bulkBodyColor}
                    onChange={(e) => setBulkBodyColor(e.target.value)}
                    className="w-7 h-6 border border-[#dfd1b2] rounded cursor-pointer bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => onBulkChangeColor(bulkBodyColor)}
                    className="ac-btn ac-btn-wood px-2.5 py-1 rounded-full text-[10.5px] font-extrabold cursor-pointer"
                  >
                    一括適用
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#6e5a47]">ラベル色</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={bulkTextColor}
                    onChange={(e) => setBulkTextColor(e.target.value)}
                    className="w-7 h-6 border border-[#dfd1b2] rounded cursor-pointer bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => onBulkChangeTextColor(bulkTextColor)}
                    className="ac-btn ac-btn-leaf px-2.5 py-1 rounded-full text-[10.5px] font-extrabold cursor-pointer"
                  >
                    一括適用
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="ac-card p-3.5 space-y-1.5">
          <div className="text-[11px] font-extrabold text-[#8d5420] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#e8a838]" />
            べんりなキー操作
          </div>
          <div className="text-[11px] font-bold text-[#6e5a47] space-y-1">
            <div className="flex justify-between">
              <span>矢印キー</span>
              <span className="text-[#8d5420]">10cm移動</span>
            </div>
            <div className="flex justify-between">
              <span>Shift + 矢印</span>
              <span className="text-[#8d5420]">1cm微調整</span>
            </div>
            <div className="flex justify-between">
              <span>R キー</span>
              <span className="text-[#8d5420]">45°回転</span>
            </div>
            <div className="flex justify-between">
              <span>Delete</span>
              <span className="text-[#d95338]">削除</span>
            </div>
            <div className="flex justify-between">
              <span>Ctrl + Z / Y</span>
              <span className="text-[#46b272]">戻す・進む</span>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  const isContainer = (CONTAINER_GENRES as readonly string[]).includes(item.genre);
  const isShelf = item.genre === '棚';
  const isLadder =
    item.name.includes('ハシゴシェルフ') || item.name.includes('はしごシェルフ');
  const currentShelfLevels = item.shelfLevels ?? (isLadder ? 3 : 4);
  const isWallPanel =
    item.genre === 'パネル' &&
    (item.name.includes('壁掛け') || item.name.includes('A1') || item.topElevation !== undefined);
  const currentTopElevation = item.topElevation ?? Math.max(item.z, 180);
  const safeBodyColor = normalizeHex(item.color, '#e8c396');
  const safeTextColor = normalizeHex(item.textColor, '#222222');
  const specialNote = getSpecial3DModelNote(item);

  return (
    <aside className="w-[252px] bg-[#f9f5e6] border-l-[3px] border-[#e5d8bc] flex flex-col shrink-0 z-20 no-print">
      {/* あつ森の名札ピル風ヘッダー */}
      <div className="px-3.5 py-2.5 bg-[#fffdf5] border-b-2 border-[#e9dec6] flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-[#4a3728]">選択アイテム</span>
        <span className="px-2.5 py-0.5 rounded-full bg-[#46b272] text-white text-[10px] font-extrabold">
          {item.genre}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* 名称カード */}
        <div className="ac-card p-3 space-y-1.5">
          <label className="block text-[11px] font-extrabold text-[#7c6855]">
            表示名称
          </label>
          <input
            type="text"
            value={item.name}
            onChange={(e) => onUpdate(item.id, { name: e.target.value })}
            className="w-full px-2.5 py-1.5 text-xs font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl focus:outline-none focus:border-[#46b272]"
          />
          {(item.maker || item.material) && (
            <div className="text-[10.5px] font-bold text-[#8d5420]">
              {[item.maker, item.material].filter(Boolean).join(' ／ ')}
            </div>
          )}
          {specialNote && (
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#fef6dc] text-[#9e7012] text-[10px] font-extrabold">
              <Sparkles className="w-3 h-3 shrink-0" />
              特別3Dモデル対応
            </div>
          )}
        </div>

        {/* 天板／棚の各段 詳細レイアウトボタン */}
        {isContainer && (
          <button
            type="button"
            onClick={() => onOpenDetail(item.id)}
            className="ac-btn ac-btn-leaf w-full py-2.5 px-3 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Search className="w-4 h-4" />
            {isShelf ? '棚の各段に展示品を配置' : '天板の詳細レイアウト'}
            {item.children && item.children.length > 0 && (
              <span className="bg-white text-[#2e8953] px-2 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums">
                {item.children.length}点
              </span>
            )}
          </button>
        )}

        {/* 棚専用：段数変更カード */}
        {isShelf && (
          <div className="ac-card p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-[#2e8953] flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" />
                棚の段数
              </span>
              <span className="text-[11px] font-extrabold text-[#4a3728] tabular-nums">
                現在 {currentShelfLevels}段
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {[2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    const nextChildren = (item.children || []).map((c) => {
                      const lv = c.shelfLevel ?? 0;
                      return lv >= n ? { ...c, shelfLevel: n - 1 } : c;
                    });
                    onUpdate(item.id, { shelfLevels: n, children: nextChildren });
                  }}
                  className={`ac-btn py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer border ${
                    currentShelfLevels === n
                      ? 'bg-[#46b272] text-white border-[#2e8953]'
                      : 'bg-[#f9f5e6] text-[#6e5a47] border-[#dfd1b2] hover:bg-[#efe6ce]'
                  }`}
                >
                  {n}段
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 壁掛けパネル専用：地面から上端までの高さ設定カード */}
        {isWallPanel && (
          <div className="ac-card p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-[#2e8953] flex items-center gap-1">
                <ArrowUpFromLine className="w-3.5 h-3.5" />
                壁掛け高さ（上端）
              </span>
              <span className="text-[10.5px] font-bold text-[#7c6855] tabular-nums">
                下端 {Math.max(0, currentTopElevation - item.z)}cm
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={item.z}
                max={260}
                step={5}
                value={currentTopElevation}
                onChange={(e) =>
                  onUpdate(item.id, { topElevation: parseInt(e.target.value, 10) })
                }
                className="flex-1 accent-[#46b272] cursor-pointer"
              />
              <input
                type="number"
                min={item.z}
                max={400}
                value={Math.round(currentTopElevation)}
                onChange={(e) =>
                  onUpdate(item.id, {
                    topElevation: Math.max(item.z, parseInt(e.target.value, 10) || item.z),
                  })
                }
                className="w-16 px-1.5 py-1 text-xs font-extrabold tabular-nums bg-[#f9f5e6] border border-[#dfd1b2] rounded-lg text-center"
              />
            </div>
            <div className="grid grid-cols-4 gap-1">
              {[160, 180, 200, 220].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => onUpdate(item.id, { topElevation: v })}
                  className={`ac-btn py-1 rounded-lg text-[10px] font-extrabold tabular-nums cursor-pointer border ${
                    currentTopElevation === v
                      ? 'bg-[#e3f5e9] border-[#46b272] text-[#287c4b]'
                      : 'bg-[#f9f5e6] border-[#dfd1b2] text-[#6e5a47] hover:bg-[#efe6ce]'
                  }`}
                >
                  {v}cm
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 寸法＆座標カード */}
        <div className="ac-card p-3 space-y-3">
          <div>
            <label className="block text-[11px] font-extrabold text-[#7c6855] mb-1">
              サイズ（cm）
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { key: 'w', label: '幅 W' },
                  { key: 'h', label: '奥行 D' },
                  { key: 'z', label: '高さ H' },
                ] as const
              ).map(({ key, label }) => (
                <div key={key}>
                  <span className="text-[10px] font-bold text-[#8a7763]">{label}</span>
                  <input
                    type="number"
                    min={key === 'z' ? 0 : 1}
                    value={Math.round(item[key])}
                    onChange={(e) =>
                      onUpdate(item.id, {
                        [key]: Math.max(key === 'z' ? 0 : 1, parseInt(e.target.value, 10) || 0),
                      })
                    }
                    className="w-full px-1.5 py-1 text-xs font-extrabold tabular-nums bg-[#f9f5e6] border border-[#dfd1b2] rounded-lg"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-[#7c6855] mb-1">
              位置（cm）
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <span className="text-[10px] font-bold text-[#8a7763]">左から X</span>
                <input
                  type="number"
                  value={Math.round(item.x)}
                  onChange={(e) => onUpdate(item.id, { x: parseInt(e.target.value, 10) || 0 })}
                  className="w-full px-2 py-1 text-xs font-extrabold tabular-nums bg-[#f9f5e6] border border-[#dfd1b2] rounded-lg"
                />
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#8a7763]">上から Y</span>
                <input
                  type="number"
                  value={Math.round(item.y)}
                  onChange={(e) => onUpdate(item.id, { y: parseInt(e.target.value, 10) || 0 })}
                  className="w-full px-2 py-1 text-xs font-extrabold tabular-nums bg-[#f9f5e6] border border-[#dfd1b2] rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* 回転 */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-extrabold text-[#7c6855] tabular-nums">
                向き: {item.angle}°
              </label>
              <button
                type="button"
                onClick={() => onUpdate(item.id, { angle: (item.angle + 45) % 360 })}
                className="ac-btn px-2 py-0.5 rounded-full bg-[#f5e7cf] hover:bg-[#edd9b7] text-[#8d5420] text-[11px] font-extrabold flex items-center gap-0.5 cursor-pointer"
              >
                <RotateCw className="w-3 h-3" />
                45°回転
              </button>
            </div>
            <input
              type="range"
              min={0}
              max={355}
              step={5}
              value={((item.angle % 360) + 360) % 360}
              onChange={(e) => onUpdate(item.id, { angle: parseInt(e.target.value, 10) })}
              className="w-full accent-[#46b272] cursor-pointer"
            />
          </div>
        </div>

        {/* 見た目カード（本体色・ラベル色・2Dラベル表示） */}
        <div className="ac-card p-3 space-y-3">
          {/* 本体色 */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-[#7c6855]">本体色</span>
              <label className="ac-btn flex items-center gap-1.5 bg-[#f9f5e6] hover:bg-[#efe6ce] border-2 border-[#dfd1b2] rounded-full px-2.5 py-0.5 cursor-pointer relative">
                <span
                  className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                  style={{ backgroundColor: safeBodyColor }}
                />
                <span className="text-[10px] font-extrabold tabular-nums text-[#4a3728]">
                  {safeBodyColor}
                </span>
                <input
                  type="color"
                  value={safeBodyColor}
                  onInput={(e) => onUpdate(item.id, { color: (e.target as HTMLInputElement).value })}
                  onChange={(e) => onUpdate(item.id, { color: e.target.value })}
                  className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                />
              </label>
            </div>
            <div className="flex items-center gap-1 flex-wrap">
              {BODY_COLOR_SWATCHES.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  onClick={() => onUpdate(item.id, { color: sw.hex })}
                  title={sw.label}
                  className={`w-5 h-5 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                    safeBodyColor === sw.hex
                      ? 'border-[#4a3728] scale-110 ring-2 ring-[#46b272]/40'
                      : 'border-[#d4c3a0]'
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              ))}
            </div>
          </div>

          {/* ラベル文字色 */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-[#7c6855]">ラベル色</span>
              <label className="ac-btn flex items-center gap-1.5 bg-[#f9f5e6] hover:bg-[#efe6ce] border-2 border-[#dfd1b2] rounded-full px-2.5 py-0.5 cursor-pointer relative">
                <span
                  className="w-4 h-4 rounded-full border border-black/20 shrink-0 flex items-center justify-center text-[9px] font-extrabold bg-white"
                  style={{ color: safeTextColor }}
                >
                  A
                </span>
                <span className="text-[10px] font-extrabold tabular-nums text-[#4a3728]">
                  {safeTextColor}
                </span>
                <input
                  type="color"
                  value={safeTextColor}
                  onInput={(e) =>
                    onUpdate(item.id, { textColor: (e.target as HTMLInputElement).value })
                  }
                  onChange={(e) => onUpdate(item.id, { textColor: e.target.value })}
                  className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                />
              </label>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {TEXT_COLOR_SWATCHES.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  onClick={() => onUpdate(item.id, { textColor: sw.hex })}
                  title={sw.label}
                  className={`w-5 h-5 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                    safeTextColor === sw.hex
                      ? 'border-[#46b272] scale-110 ring-2 ring-[#46b272]/40'
                      : 'border-[#d4c3a0]'
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-[#7c6855] mb-1">
              2Dラベル表示
            </label>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { value: 'full', label: 'すべて' },
                  { value: 'name_only', label: '名称' },
                  { value: 'hidden', label: 'かくす' },
                ] as { value: LabelState; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdate(item.id, { labelState: opt.value })}
                  className={`ac-btn py-1.5 text-[11px] font-extrabold rounded-xl cursor-pointer ${
                    item.labelState === opt.value
                      ? 'bg-[#be7b3c] text-white'
                      : 'bg-[#f9f5e6] text-[#6e5a47] border border-[#dfd1b2] hover:bg-[#efe6ce]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 下部アクション */}
      <div className="p-3 bg-[#fffdf5] border-t-2 border-[#e9dec6] grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onDuplicate(item.id)}
          className="ac-btn ac-btn-cream py-2 px-2 rounded-full text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5 text-[#4db3d6]" />
          複製
        </button>
        <button
          type="button"
          onClick={() => onDelete(item.id)}
          className="ac-btn ac-btn-coral py-2 px-2 rounded-full text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          削除
        </button>
      </div>
    </aside>
  );
};
