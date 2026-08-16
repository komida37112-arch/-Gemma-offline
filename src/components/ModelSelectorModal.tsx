import React from 'react';
import { Cpu, Download, Check, Sparkles, Zap, HardDrive, ShieldCheck, AlertTriangle, X } from 'lucide-react';
import { GemmaModelId, ModelLoadProgress } from '../types';
import { MODEL_OPTIONS } from '../services/webllmEngine';

interface ModelSelectorModalProps {
  currentModelId: GemmaModelId;
  isEngineLoaded: boolean;
  isLoadingEngine: boolean;
  loadProgress: ModelLoadProgress | null;
  loadError: string | null;
  onSelectAndLoadModel: (modelId: GemmaModelId) => void;
  onClose: () => void;
}

export const ModelSelectorModal: React.FC<ModelSelectorModalProps> = ({
  currentModelId,
  isEngineLoaded,
  isLoadingEngine,
  loadProgress,
  loadError,
  onSelectAndLoadModel,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                Gemma モデル選択・WebGPUロード
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ブラウザ内で動くオープンモデルを選択してローカルGPUに読み込みます
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isLoadingEngine}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Download / Progress Bar Banner */}
        {isLoadingEngine && loadProgress && (
          <div className="p-4 bg-indigo-600 text-white space-y-2 animate-pulse">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="flex items-center gap-2">
                <Download className="w-4 h-4 animate-bounce" />
                {loadProgress.text || 'モデルデータを初期化中...'}
              </span>
              <span>{Math.round(loadProgress.progress * 100)}%</span>
            </div>
            <div className="w-full bg-indigo-900/50 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-400 h-full transition-all duration-300"
                style={{ width: `${Math.max(5, loadProgress.progress * 100)}%` }}
              />
            </div>
            <p className="text-[11px] text-indigo-100 opacity-90 text-right">
              一度ダウンロードされるとブラウザのローカルストレージに自動保存されます
            </p>
          </div>
        )}

        {loadError && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border-b border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
            <div>
              <p className="font-semibold">ロードエラーが発生しました</p>
              <p className="mt-0.5">{loadError}</p>
            </div>
          </div>
        )}

        {/* Model Cards Grid */}
        <div className="p-6 overflow-y-auto space-y-3">
          {MODEL_OPTIONS.map((model) => {
            const isSelected = currentModelId === model.id;
            const isLoaded = isSelected && isEngineLoaded;

            return (
              <div
                key={model.id}
                onClick={() => !isLoadingEngine && onSelectAndLoadModel(model.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/80'
                } ${isLoadingEngine ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {/* Left Info */}
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 dark:text-white text-sm">
                      {model.name}
                    </span>
                    {model.family === 'Gemma' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                        Google Gemma
                      </span>
                    )}
                    {model.recommended && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> おすすめ
                      </span>
                    )}
                    {model.family === 'Demo' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                        <Zap className="w-3 h-3" /> インスタント
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {model.description}
                  </p>
                  <div className="flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                    <span className="flex items-center gap-1 font-mono">
                      <Download className="w-3 h-3 text-slate-400" />
                      DL容量: {model.size}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <HardDrive className="w-3 h-3 text-slate-400" />
                      推奨VRAM: {model.vram}
                    </span>
                  </div>
                </div>

                {/* Right Action Button */}
                <div className="shrink-0 flex items-center">
                  {isLoaded ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      <Check className="w-4 h-4" /> ロード済み
                    </span>
                  ) : (
                    <button
                      disabled={isLoadingEngine}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectAndLoadModel(model.id);
                      }}
                      className={`w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                        model.recommended || isSelected
                          ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      ロード実行
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Note */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1 text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            すべてのモデルは端末内で完全ローカル動作します
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold transition"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};
