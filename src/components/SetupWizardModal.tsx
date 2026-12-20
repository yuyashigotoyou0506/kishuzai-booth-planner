import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  FolderOpen,
  Grid,
  History,
  Leaf,
  Sparkles,
  X,
} from 'lucide-react';
import { PrintMeta, StageConfig, StageShape } from '../types/layout';
import { computeStageGeometry, getDefaultEdges } from '../utils/geometry';

interface SetupWizardModalProps {
  initialStage: StageConfig;
  initialPrintMeta: PrintMeta;
  /** 前回保存された作業中データがある場合の件数（0なら非表示） */
  savedItemCount: number;
  savedEventName?: string;
  /** 作業中に「新規作成」から開いた場合は閉じるボタンを表示 */
  canCancel: boolean;
  onCompleteNew: (stage: StageConfig, printMeta: PrintMeta) => void;
  onResumePrevious?: () => void;
  onLoadProjectFile: (file: File) => void;
  onCancel?: () => void;
}

const EDGE_LABELS: Record<StageShape, string[]> = {
  rect: ['A（上辺）', 'B（右辺）', 'C（下辺）', 'D（左辺）'],
  triangle: ['A（底辺）', 'B（右辺）', 'C（左辺）'],
  pentagon: ['A（右上）', 'B（右下）', 'C（下辺）', 'D（左下）', 'E（左上）'],
  circle: ['A（直径）'],
};

const PRESETS = [
  { label: '1小間', sub: '300×300cm', edges: [300, 300, 300, 300] },
  { label: '2小間', sub: '600×300cm', edges: [600, 300, 600, 300] },
  { label: '商業施設', sub: '1100×400cm', edges: [1100, 400, 1100, 400] },
  { label: '大型ブース', sub: '900×600cm', edges: [900, 600, 900, 600] },
];

export const SetupWizardModal: React.FC<SetupWizardModalProps> = ({
  initialStage,
  initialPrintMeta,
  savedItemCount,
  savedEventName,
  canCancel,
  onCompleteNew,
  onResumePrevious,
  onLoadProjectFile,
  onCancel,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [stage, setStage] = useState<StageConfig>(() => ({
    shape: initialStage.shape,
    edges: [...initialStage.edges],
  }));
  const [meta, setMeta] = useState<PrintMeta>(() => ({
    year: initialPrintMeta.year || '令和8年度',
    startDate: '',
    endDate: '',
    eventName: '',
  }));

  const fileInputRef = useRef<HTMLInputElement>(null);

  const stageGeom = useMemo(() => computeStageGeometry(stage), [stage]);

  const handleShapeChange = (shape: StageShape) => {
    setStage({ shape, edges: getDefaultEdges(shape) });
  };

  const handleEdgeChange = (idx: number, val: number) => {
    const next = [...stage.edges];
    next[idx] = Math.max(20, val || 20);
    setStage({ ...stage, edges: next });
  };

  const titlePreview = useMemo(() => {
    const parts = [
      meta.year.trim(),
      meta.startDate.trim() && meta.endDate.trim()
        ? `${meta.startDate.trim()}〜${meta.endDate.trim()}`
        : meta.startDate.trim() || meta.endDate.trim(),
      meta.eventName.trim(),
    ].filter(Boolean);
    return parts.length > 0 ? parts.join('　') : '紀州材PRブース レイアウト案';
  }, [meta]);

  // プレビューSVG用のviewBox正規化
  const previewSvg = useMemo(() => {
    const pad = Math.max(stageGeom.width, stageGeom.height) * 0.14;
    const vbW = stageGeom.width + pad * 2;
    const vbH = stageGeom.height + pad * 2;
    const ptsStr = stageGeom.points
      .map((p) => `${p.x + pad},${p.y + pad}`)
      .join(' ');
    return { pad, vbW, vbH, ptsStr };
  }, [stageGeom]);

  return (
    <div className="fixed inset-0 z-50 bg-[#3d3124]/55 backdrop-blur-xs flex items-center justify-center p-4 no-print">
      <div className="animate-ac-pop bg-[#fffdf5] rounded-[28px] shadow-2xl w-full max-w-[680px] overflow-hidden border-[3px] border-[#e2d5b8] flex flex-col max-h-[92vh]">
        {/* 上部ヘッダー＆ステップインジケーター */}
        <div className="px-6 py-4 bg-[#f9f5e6] border-b-2 border-[#e9dec6] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#46b272] border-b-[3px] border-[#2e8953] flex items-center justify-center shrink-0">
              <Leaf className="w-5 h-5 text-white fill-white/25" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#4a3728] leading-tight">
                新しいブースレイアウトをつくる
              </h2>
              <p className="text-[11px] font-bold text-[#7c6855] mt-0.5">
                {step === 1
                  ? 'まずは展示会場のかたちとサイズを決めましょう'
                  : '展示会の名前や開催日を設定しましょう（あとから変更もOK）'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* 2ステップピル */}
            <div className="flex items-center gap-1.5 bg-[#fffdf5] px-2.5 py-1 rounded-full border-2 border-[#e5d8bc]">
              <span
                className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center ${
                  step === 1
                    ? 'bg-[#46b272] text-white'
                    : 'bg-[#e3f5e9] text-[#287c4b]'
                }`}
              >
                1
              </span>
              <span className="w-3 h-0.5 bg-[#dfd1b2] rounded" />
              <span
                className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center ${
                  step === 2
                    ? 'bg-[#46b272] text-white'
                    : 'bg-[#f1ead6] text-[#9b8972]'
                }`}
              >
                2
              </span>
            </div>

            {canCancel && onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="ac-btn p-1.5 rounded-full hover:bg-[#ede4cc] cursor-pointer"
                title="閉じる"
              >
                <X className="w-4 h-4 text-[#7c6855]" />
              </button>
            )}
          </div>
        </div>

        {/* コンテンツ本体 */}
        <div className="p-6 overflow-y-auto flex-1">
          {step === 1 ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              {/* 左：会場形状リアルタイムプレビュー */}
              <div className="md:col-span-5 ac-card p-4 flex flex-col items-center justify-center bg-[#f4f9ef] border-[#cfe2c7]">
                <div className="text-[11px] font-extrabold text-[#2e8953] mb-2 flex items-center gap-1">
                  <Grid className="w-3.5 h-3.5" />
                  会場サイズプレビュー
                </div>
                <div className="w-full h-[170px] flex items-center justify-center">
                  <svg
                    viewBox={`0 0 ${previewSvg.vbW} ${previewSvg.vbH}`}
                    className="max-w-full max-h-full overflow-visible"
                  >
                    {stageGeom.circle ? (
                      <circle
                        cx={stageGeom.circle.cx + previewSvg.pad}
                        cy={stageGeom.circle.cy + previewSvg.pad}
                        r={stageGeom.circle.r}
                        fill="#ffffff"
                        stroke="#be7b3c"
                        strokeWidth={Math.max(4, previewSvg.vbW * 0.015)}
                      />
                    ) : (
                      <polygon
                        points={previewSvg.ptsStr}
                        fill="#ffffff"
                        stroke="#be7b3c"
                        strokeWidth={Math.max(4, previewSvg.vbW * 0.015)}
                        strokeLinejoin="round"
                      />
                    )}
                  </svg>
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border-2 border-[#d5e6cd] text-xs font-extrabold text-[#287c4b] tabular-nums">
                  面積 約 {stageGeom.areaSqm.toFixed(1)} ㎡
                </div>
                <div className="text-[11px] font-bold text-[#6e7d67] mt-1 tabular-nums">
                  {stage.shape === 'circle'
                    ? `直径 ${stage.edges[0]} cm`
                    : `${Math.round(stageGeom.width)} × ${Math.round(stageGeom.height)} cm`}
                </div>
              </div>

              {/* 右：形状・サイズ入力 */}
              <div className="md:col-span-7 space-y-4">
                {/* 会場のかたち */}
                <div>
                  <label className="block text-xs font-extrabold text-[#4a3728] mb-1.5">
                    ① 会場のかたち
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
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
                        className={`ac-btn py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                          stage.shape === opt.value
                            ? 'ac-btn-wood'
                            : 'ac-btn-cream'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 各辺の長さ入力 */}
                <div>
                  <label className="block text-xs font-extrabold text-[#4a3728] mb-1.5">
                    ② 辺の長さ（cm）
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {EDGE_LABELS[stage.shape].map((lbl, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 bg-[#f9f5e6] border-2 border-[#e5d8bc] rounded-xl px-3 py-1.5"
                      >
                        <span className="text-[11px] font-bold text-[#6e5a47]">
                          {lbl}
                        </span>
                        <input
                          type="number"
                          min={50}
                          step={10}
                          value={stage.edges[idx] ?? 300}
                          onChange={(e) =>
                            handleEdgeChange(idx, parseInt(e.target.value, 10))
                          }
                          className="w-20 bg-white border border-[#dfd1b2] rounded-lg px-2 py-1 text-xs font-extrabold text-right tabular-nums focus:outline-none focus:border-[#46b272]"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* プリセット */}
                <div>
                  <div className="text-[11px] font-extrabold text-[#7c6855] mb-1.5">
                    よく使うサイズから選ぶ
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {PRESETS.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setStage({ shape: 'rect', edges: [...p.edges] })}
                        className="ac-btn ac-btn-cream px-2 py-1.5 rounded-xl text-center cursor-pointer"
                      >
                        <div className="text-[11px] font-extrabold text-[#4a3728]">
                          {p.label}
                        </div>
                        <div className="text-[10px] font-bold text-[#8a7763] tabular-nums">
                          {p.sub}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ステップ2：展示会名・開催日（任意） */
            <div className="space-y-4 max-w-lg mx-auto">
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#f1faf4] border-2 border-[#c8e8d3] text-xs font-bold text-[#287c4b]">
                <Calendar className="w-4 h-4 shrink-0" />
                入力はすべて任意です。入力した内容は図面を印刷するときのタイトルとして表示されます。
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#4a3728] mb-1">
                    展示会・イベント名
                  </label>
                  <input
                    type="text"
                    value={meta.eventName}
                    onChange={(e) => setMeta({ ...meta, eventName: e.target.value })}
                    placeholder="例: 優しい木のひろば in 大阪"
                    autoFocus
                    className="w-full px-3.5 py-2.5 text-sm font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl focus:outline-none focus:border-[#46b272]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-xs font-extrabold text-[#4a3728] mb-1">
                      年度
                    </label>
                    <input
                      type="text"
                      value={meta.year}
                      onChange={(e) => setMeta({ ...meta, year: e.target.value })}
                      placeholder="例: 令和8年度"
                      className="w-full px-3 py-2 text-sm font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl focus:outline-none focus:border-[#46b272]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-[#4a3728] mb-1">
                      開始日
                    </label>
                    <input
                      type="text"
                      value={meta.startDate}
                      onChange={(e) => setMeta({ ...meta, startDate: e.target.value })}
                      placeholder="例: 9/11"
                      className="w-full px-3 py-2 text-sm font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl focus:outline-none focus:border-[#46b272]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-[#4a3728] mb-1">
                      終了日
                    </label>
                    <input
                      type="text"
                      value={meta.endDate}
                      onChange={(e) => setMeta({ ...meta, endDate: e.target.value })}
                      placeholder="例: 9/13"
                      className="w-full px-3 py-2 text-sm font-bold bg-[#f9f5e6] border-2 border-[#e2d5b8] rounded-xl focus:outline-none focus:border-[#46b272]"
                    />
                  </div>
                </div>
              </div>

              {/* 印刷タイトルプレビュー */}
              <div className="ac-card p-3.5 bg-[#faf7ee] text-center">
                <div className="text-[10.5px] font-extrabold text-[#8a7763] mb-1">
                  印刷時のタイトル表示プレビュー
                </div>
                <div className="text-sm font-extrabold text-[#4a3728]">
                  {titlePreview}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* フッターアクション */}
        <div className="px-6 py-4 bg-[#f9f5e6] border-t-2 border-[#e9dec6] flex flex-wrap items-center justify-between gap-2">
          {step === 1 ? (
            <>
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onLoadProjectFile(f);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="ac-btn ac-btn-cream px-3 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-[#be7b3c]" />
                  JSONを開く
                </button>
                {savedItemCount > 0 && onResumePrevious && (
                  <button
                    type="button"
                    onClick={onResumePrevious}
                    className="ac-btn ac-btn-cream px-3 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                    title="前回作成していたレイアウトをそのまま開く"
                  >
                    <History className="w-3.5 h-3.5 text-[#4db3d6]" />
                    前回の続き（{savedEventName ? `${savedEventName}・` : ''}{savedItemCount}点）
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="ac-btn ac-btn-leaf px-5 py-2.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                次へ（展示会名の入力）
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="ac-btn ac-btn-cream px-4 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                会場サイズに戻る
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onCompleteNew(stage, {
                      year: '',
                      startDate: '',
                      endDate: '',
                      eventName: '',
                    })
                  }
                  className="ac-btn ac-btn-cream px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer"
                >
                  入力せずスキップ
                </button>
                <button
                  type="button"
                  onClick={() => onCompleteNew(stage, meta)}
                  className="ac-btn ac-btn-leaf px-5 py-2.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  白紙のレイアウトをはじめる
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
