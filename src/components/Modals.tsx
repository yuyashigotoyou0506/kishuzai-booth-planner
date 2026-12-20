import React from 'react';
import { AlertTriangle, FileSpreadsheet, FileText, Printer, X } from 'lucide-react';
import { PrintMeta } from '../types/layout';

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
