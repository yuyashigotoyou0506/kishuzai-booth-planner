import React, { useState } from 'react';
import { AlertTriangle, ArrowUpFromLine, Check, FileSpreadsheet, FileText, Layers, Printer, X } from 'lucide-react';
import { CatalogItem, PrintMeta } from '../types/layout';

interface PrintModalProps {
  meta: PrintMeta;
  onChangeMeta: (meta: PrintMeta) => void;
  onExecute: () => void;
  onClose: () => void;
}

export const PrintModal: React.FC<PrintModalProps> = ({
  meta,
  onChangeMeta,
  onExecute,
  onClose,
}) => (
  <div className="fixed inset-0 z-50 bg-[#3a2d20]/50 backdrop-blur-xs flex items-center justify-center p-4 no-print">
    <div className="animate-ac-pop bg-[#fffdf5] rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border-[3px] border-[#e2d5b8]">
      <div className="px-5 py-3.5 bg-[#f9f5e6] border-b-2 border-[#e9dec6] flex items-center justify-between">
        <div className="flex items-center gap-2 font-extrabold text-sm text-[#4a3728]">
          <span className="w-7 h-7 rounded-xl bg-[#46b272] text-white flex items-center justify-center">
            <Printer className="w-4 h-4" />
          </span>
          印刷タイトルの設定（A4横向き）
        </div>
        <button type="button" onClick={onClose} className="ac-btn p-1.5 hover:bg-[#ede4cc] rounded-full cursor-pointer">
          <X className="w-4 h-4 text-[#7c6855]" />
        </button>
      </div>

      <div className="p-5 space-y-3">
        <div>
          <label className="block text-xs font-extrabold text-[#6e5a47] mb-1">年度</label>
          <input
            type="text"
            value={meta.year}
            onChange={(e) => onChangeMeta({ ...meta, year: e.target.value })}
            placeholder="例: 令和8年度"
            className="w-full px-3.5 py-2 text-sm font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl focus:outline-none focus:border-[#46b272]"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-extrabold text-[#6e5a47] mb-1">開始日</label>
            <input
              type="text"
              value={meta.startDate}
              onChange={(e) => onChangeMeta({ ...meta, startDate: e.target.value })}
              placeholder="例: 9/11"
              className="w-full px-3.5 py-2 text-sm font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl focus:outline-none focus:border-[#46b272]"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold text-[#6e5a47] mb-1">終了日</label>
            <input
              type="text"
              value={meta.endDate}
              onChange={(e) => onChangeMeta({ ...meta, endDate: e.target.value })}
              placeholder="例: 9/13"
              className="w-full px-3.5 py-2 text-sm font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl focus:outline-none focus:border-[#46b272]"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-extrabold text-[#6e5a47] mb-1">展示会名</label>
          <input
            type="text"
            value={meta.eventName}
            onChange={(e) => onChangeMeta({ ...meta, eventName: e.target.value })}
            placeholder="例: 優しい木のひろば"
            className="w-full px-3.5 py-2 text-sm font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl focus:outline-none focus:border-[#46b272]"
          />
        </div>
        <p className="text-[11px] font-medium text-[#7c6855] bg-[#f9f5e6] p-2.5 rounded-xl border border-[#e9dec6]">
          ※ 印刷時は2D図面を白背景・A4横向き1ページへ自動調整します。3Dパースは「写真保存」ボタンからPNG保存できます。
        </p>
      </div>

      <div className="px-5 py-3.5 bg-[#f9f5e6] border-t-2 border-[#e9dec6] flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="ac-btn ac-btn-cream px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer"
        >
          キャンセル
        </button>
        <button
          type="button"
          onClick={onExecute}
          className="ac-btn ac-btn-leaf px-5 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          印刷を実行
        </button>
      </div>
    </div>
  </div>
);

interface ExportModalProps {
  onExportCsv: () => void;
  onExportPdf: () => void;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  onExportCsv,
  onExportPdf,
  onClose,
}) => (
  <div className="fixed inset-0 z-50 bg-[#3a2d20]/50 backdrop-blur-xs flex items-center justify-center p-4 no-print">
    <div className="animate-ac-pop bg-[#fffdf5] rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border-[3px] border-[#e2d5b8]">
      <div className="px-5 py-3.5 bg-[#f9f5e6] border-b-2 border-[#e9dec6] flex items-center justify-between">
        <span className="font-extrabold text-sm text-[#4a3728]">配置アイテムリスト出力</span>
        <button type="button" onClick={onClose} className="ac-btn p-1.5 hover:bg-[#ede4cc] rounded-full cursor-pointer">
          <X className="w-4 h-4 text-[#7c6855]" />
        </button>
      </div>
      <div className="p-5 space-y-4 text-center">
        <p className="text-xs font-medium text-[#6e5a47] leading-relaxed">
          フロア上の展示品および天板上の小物内訳を出力します（来場者・柱・壁・通路・区画は自動除外されます）。
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onExportCsv}
            className="ac-btn ac-btn-leaf py-3.5 px-3 rounded-2xl text-xs font-extrabold flex flex-col items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-5 h-5" />
            CSV出力 (Excel)
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            className="ac-btn ac-btn-coral py-3.5 px-3 rounded-2xl text-xs font-extrabold flex flex-col items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-5 h-5" />
            PDF / 印刷一覧
          </button>
        </div>
      </div>
    </div>
  </div>
);

interface ConfirmClearModalProps {
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmClearModal: React.FC<ConfirmClearModalProps> = ({
  onConfirm,
  onClose,
}) => (
  <div className="fixed inset-0 z-50 bg-[#3a2d20]/50 backdrop-blur-xs flex items-center justify-center p-4 no-print">
    <div className="animate-ac-pop bg-[#fffdf5] rounded-3xl shadow-2xl w-full max-w-sm p-6 text-center border-[3px] border-[#e2d5b8]">
      <div className="w-12 h-12 rounded-2xl bg-[#fde8e1] text-[#ea6f52] flex items-center justify-center mx-auto mb-3">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <h3 className="text-sm font-extrabold text-[#4a3728]">配置をすべてクリアしますか？</h3>
      <p className="text-xs font-medium text-[#7c6855] mt-1.5">
        図面上のアイテムをすべて削除します（元に戻すボタンで復帰できます）。
      </p>
      <div className="mt-5 flex justify-center gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="ac-btn ac-btn-cream px-5 py-2 rounded-full text-xs font-extrabold cursor-pointer"
        >
          キャンセル
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="ac-btn ac-btn-coral px-5 py-2 rounded-full text-xs font-extrabold cursor-pointer"
        >
          クリアする
        </button>
      </div>
    </div>
  </div>
);

interface PlacementOptionModalProps {
  item: CatalogItem;
  mode: 'shelf' | 'wall-panel';
  onConfirm: (opts: { shelfLevels?: number; topElevation?: number }) => void;
  onClose: () => void;
}

/**
 * 棚の段数選択・壁掛けパネルの上端高さ設定を配置時に行うポップアップモーダル
 */
export const PlacementOptionModal: React.FC<PlacementOptionModalProps> = ({
  item,
  mode,
  onConfirm,
  onClose,
}) => {
  const isLadder = item.name.includes('ハシゴシェルフ') || item.name.includes('はしごシェルフ');
  const [shelfLevels, setShelfLevels] = useState<number>(isLadder ? 3 : 4);
  const [topElevation, setTopElevation] = useState<number>(Math.max(item.z, 180));

  const bottomElevation = Math.max(0, topElevation - item.z);

  return (
    <div className="fixed inset-0 z-50 bg-[#3a2d20]/50 backdrop-blur-xs flex items-center justify-center p-4 no-print">
      <div className="animate-ac-pop bg-[#fffdf5] rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border-[3px] border-[#e2d5b8]">
        <div className="px-5 py-3.5 bg-[#f9f5e6] border-b-2 border-[#e9dec6] flex items-center justify-between">
          <div className="flex items-center gap-2 font-extrabold text-sm text-[#4a3728]">
            <span className="w-7 h-7 rounded-xl bg-[#46b272] text-white flex items-center justify-center">
              {mode === 'shelf' ? (
                <Layers className="w-4 h-4" />
              ) : (
                <ArrowUpFromLine className="w-4 h-4" />
              )}
            </span>
            {mode === 'shelf' ? '棚の段数を選んで配置' : '壁掛けパネルの高さ設定'}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ac-btn p-1.5 hover:bg-[#ede4cc] rounded-full cursor-pointer"
          >
            <X className="w-4 h-4 text-[#7c6855]" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="bg-[#f9f5e6] rounded-2xl p-3 border border-[#e9dec6]">
            <div className="text-xs font-extrabold text-[#4a3728]">{item.name}</div>
            <div className="text-[11px] font-bold text-[#7c6855] mt-0.5 tabular-nums">
              サイズ: W{item.w} × D{item.h} × H{item.z} cm
              {item.maker ? ` ／ ${item.maker}` : ''}
            </div>
          </div>

          {mode === 'shelf' ? (
            <div className="space-y-2.5">
              <label className="block text-xs font-extrabold text-[#6e5a47]">
                使用する棚の段数を選択してください
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[2, 3, 4, 5, 6].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setShelfLevels(n)}
                    className={`ac-btn py-2.5 rounded-2xl text-sm font-extrabold cursor-pointer border-2 transition ${
                      shelfLevels === n
                        ? 'bg-[#46b272] text-white border-[#2e8953] shadow-sm'
                        : 'bg-[#fffdf5] text-[#4a3728] border-[#e2d5b8] hover:bg-[#f3ecd8]'
                    }`}
                  >
                    {n}段
                  </button>
                ))}
              </div>
              <p className="text-[11px] font-medium text-[#7c6855] leading-relaxed">
                ※ 配置後、棚をダブルクリック（または右パネル「棚の各段を編集」）すると、1段目〜{shelfLevels}段目のそれぞれに展示品や小物を配置できます。段数は後からでも変更可能です。
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-extrabold text-[#6e5a47]">
                    地面からパネル上部までの高さ（cm）
                  </label>
                  <span className="text-xs font-extrabold text-[#287c4b] tabular-nums">
                    上端 {topElevation}cm（下端 {bottomElevation}cm）
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={item.z}
                    max={260}
                    step={5}
                    value={topElevation}
                    onChange={(e) => setTopElevation(parseInt(e.target.value, 10))}
                    className="flex-1 accent-[#46b272] cursor-pointer"
                  />
                  <input
                    type="number"
                    min={item.z}
                    max={400}
                    value={topElevation}
                    onChange={(e) =>
                      setTopElevation(Math.max(item.z, parseInt(e.target.value, 10) || item.z))
                    }
                    className="w-20 px-2.5 py-1.5 text-sm font-extrabold tabular-nums bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { val: 160, label: '160cm\n低め' },
                  { val: 180, label: '180cm\n標準目線' },
                  { val: 200, label: '200cm\n高め' },
                  { val: 220, label: '220cm\n上段' },
                ].map((p) => (
                  <button
                    key={p.val}
                    type="button"
                    onClick={() => setTopElevation(p.val)}
                    className={`ac-btn py-1.5 px-1 rounded-xl text-[10.5px] font-extrabold whitespace-pre-line leading-tight cursor-pointer border-2 ${
                      topElevation === p.val
                        ? 'bg-[#e3f5e9] border-[#46b272] text-[#287c4b]'
                        : 'bg-[#fffdf5] border-[#e2d5b8] text-[#6e5a47] hover:bg-[#f3ecd8]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <p className="text-[11px] font-medium text-[#7c6855] leading-relaxed">
                ※ 壁掛け紙パネル（A1縦：W{item.w}×H{item.z}cm）として3D空間の指定高さに配置します。高さは配置後も右パネルからいつでも変更できます。
              </p>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 bg-[#f9f5e6] border-t-2 border-[#e9dec6] flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="ac-btn ac-btn-cream px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer"
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={() =>
              onConfirm(mode === 'shelf' ? { shelfLevels } : { topElevation })
            }
            className="ac-btn ac-btn-leaf px-5 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            図面に配置する
          </button>
        </div>
      </div>
    </div>
  );
};
