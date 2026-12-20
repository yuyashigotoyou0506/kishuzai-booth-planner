import React, { useRef } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Columns2,
  FilePlus2,
  FileSpreadsheet,
  FolderOpen,
  Layers,
  Leaf,
  PanelLeft,
  PanelRight,
  Printer,
  Redo2,
  Sparkles,
  Save,
  Trash2,
  Undo2,
} from 'lucide-react';
import { ViewMode } from '../types/layout';

interface HeaderBarProps {
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  outOfBoundsCount: number;
  totalItemsCount: number;
  stageAreaSqm: number;
  eventTitle?: string;
  onOpenNewWizard: () => void;
  onSaveProject: () => void;
  onLoadProject: (file: File) => void;
  onOpenExport: () => void;
  onOpenPrint: () => void;
  onLoadSample: () => void;
  onRequestClear: () => void;
  showLeftPanel: boolean;
  showRightPanel: boolean;
  onToggleLeftPanel: () => void;
  onToggleRightPanel: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  viewMode,
  onChangeViewMode,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  outOfBoundsCount,
  totalItemsCount,
  stageAreaSqm,
  eventTitle,
  onOpenNewWizard,
  onSaveProject,
  onLoadProject,
  onOpenExport,
  onOpenPrint,
  onLoadSample,
  onRequestClear,
  showLeftPanel,
  showRightPanel,
  onToggleLeftPanel,
  onToggleRightPanel,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <header className="min-h-[58px] bg-[#fffdf5] text-[#4a3728] px-2.5 lg:px-4 py-1.5 flex flex-wrap lg:flex-nowrap items-center justify-between gap-1.5 lg:gap-2.5 shrink-0 border-b-[3px] border-[#e5d8bc] z-40 no-print">
      {/* 左：パネル開閉＆リーフロゴ＆ステータスバッジ */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onToggleLeftPanel}
          className={`ac-btn p-2 rounded-xl border-2 cursor-pointer shrink-0 ${
            showLeftPanel
              ? 'bg-[#e3f5e9] border-[#9fd4b2] text-[#287c4b]'
              : 'ac-btn-cream border-[#e3d6b8] text-[#6d5947]'
          }`}
          title={showLeftPanel ? '左パネル（展示品・会場）を閉じる' : '左パネル（展示品・会場）を開く'}
        >
          <PanelLeft className="w-4 h-4" />
        </button>
        <div className="w-9 h-9 rounded-2xl bg-[#46b272] border-b-[3px] border-[#2e8953] hidden xl:flex items-center justify-center shadow-sm shrink-0">
          <Leaf className="w-5 h-5 text-white fill-white/25" />
        </div>
        <div className="leading-tight min-w-0">
          <h1 className="text-[13px] xl:text-[15px] font-extrabold tracking-tight text-[#4a3728] truncate max-w-[140px] sm:max-w-[190px] xl:max-w-none">
            {eventTitle ? eventTitle : '紀州材PRブース レイアウトプランナー'}
          </h1>
          <div className="flex items-center gap-1 mt-0.5 flex-wrap">
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-[#f5eed8] text-[10px] font-bold text-[#6e563f] tabular-nums">
              {stageAreaSqm.toFixed(1)}㎡
            </span>
            <span className="hidden xl:inline-flex items-center px-2 py-0.5 rounded-full bg-[#f5eed8] text-[10px] font-bold text-[#6e563f] tabular-nums">
              配置 {totalItemsCount}点
            </span>
            {outOfBoundsCount > 0 ? (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#fde8e1] text-[#c9472a] text-[10px] font-extrabold tabular-nums">
                <AlertTriangle className="w-3 h-3" />
                はみ出し {outOfBoundsCount}
              </span>
            ) : (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#e3f6ea] text-[#287c4b] text-[10px] font-extrabold">
                <CheckCircle2 className="w-3 h-3" />
                区画内OK
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 中央：2D / 2D+3D / 3D ピル切替＋Undo/Redo */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="flex items-center bg-[#f3ecd8] p-0.5 rounded-full border-2 border-[#e3d6b8]">
          {(
            [
              { mode: '2d', label: '2D', full: '2D平面', icon: Layers },
              { mode: 'split', label: '2D+3D', full: '2D+3D', icon: Columns2 },
              { mode: '3d', label: '3D', full: '3D立体', icon: Box },
            ] as const
          ).map(({ mode, label, full, icon: Icon }) => (
            <button
              key={mode}
              type="button"
              onClick={() => onChangeViewMode(mode)}
              className={`ac-btn px-2.5 xl:px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1 cursor-pointer ${
                viewMode === mode
                  ? 'bg-[#be7b3c] text-white shadow-sm'
                  : 'text-[#6d5947] hover:text-[#4a3728] hover:bg-[#fffdf5]/70'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="xl:hidden">{label}</span>
              <span className="hidden xl:inline">{full}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            className="ac-btn ac-btn-cream p-1.5 sm:p-2 rounded-full disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            title="元に戻す (Ctrl+Z)"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            className="ac-btn ac-btn-cream p-1.5 sm:p-2 rounded-full disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            title="やり直す (Ctrl+Y)"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 右：ファイル保存・出力・印刷 */}
      <div className="flex items-center gap-1 shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onLoadProject(f);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={onOpenNewWizard}
          className="ac-btn ac-btn-cream px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          title="会場サイズから新しくレイアウトを作成"
        >
          <FilePlus2 className="w-3.5 h-3.5 text-[#46b272]" />
          <span className="hidden xl:inline">新規</span>
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="ac-btn ac-btn-cream px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          title="保存済みJSONレイアウトを開く"
        >
          <FolderOpen className="w-3.5 h-3.5 text-[#b9783a]" />
          <span className="hidden xl:inline">開く</span>
        </button>
        <button
          type="button"
          onClick={onSaveProject}
          className="ac-btn ac-btn-cream px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          title="現在のレイアウトをJSONで保存"
        >
          <Save className="w-3.5 h-3.5 text-[#4db3d6]" />
          <span className="hidden xl:inline">保存</span>
        </button>
        <button
          type="button"
          onClick={onOpenExport}
          className="ac-btn ac-btn-cream px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          title="配置リストをCSV / PDFで出力"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-[#46b272]" />
          <span className="hidden lg:inline">リスト</span>
        </button>
        <button
          type="button"
          onClick={onOpenPrint}
          className="ac-btn ac-btn-leaf px-3.5 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-sm"
          title="図面をA4横向きで印刷"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>印刷</span>
        </button>

        <div className="w-px h-6 bg-[#e5d8bc] mx-0.5" />

        <button
          type="button"
          onClick={onLoadSample}
          className="ac-btn ac-btn-cream p-2 rounded-full cursor-pointer"
          title="サンプル展示を配置して試す"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#e8a838]" />
        </button>
        <button
          type="button"
          onClick={onRequestClear}
          className="ac-btn ac-btn-coral p-2 rounded-full cursor-pointer"
          title="配置をすべてクリア"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleRightPanel}
          className={`ac-btn p-2 rounded-xl border-2 cursor-pointer shrink-0 ${
            showRightPanel
              ? 'bg-[#fbf0d1] border-[#e2c278] text-[#8c5a18]'
              : 'ac-btn-cream border-[#e3d6b8] text-[#6d5947]'
          }`}
          title={showRightPanel ? '右パネル（編集・色）を閉じる' : '右パネル（編集・色）を開く'}
        >
          <PanelRight className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
