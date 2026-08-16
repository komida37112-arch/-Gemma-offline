import React from 'react';
import { Cpu, Wifi, WifiOff, HardDrive, Settings, Zap, ShieldCheck, Sparkles } from 'lucide-react';
import { GemmaModelId, WebGPUStatus } from '../types';
import { MODEL_OPTIONS } from '../services/webllmEngine';

interface HeaderProps {
  currentModelId: GemmaModelId;
  webGpuStatus: WebGPUStatus;
  isEngineLoaded: boolean;
  isLoadingEngine: boolean;
  onOpenModelModal: () => void;
  onOpenSettings: () => void;
  onOpenDiagnostics: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentModelId,
  webGpuStatus,
  isEngineLoaded,
  isLoadingEngine,
  onOpenModelModal,
  onOpenSettings,
  onOpenDiagnostics,
}) => {
  const selectedModel = MODEL_OPTIONS.find((m) => m.id === currentModelId) || MODEL_OPTIONS[0];

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-30 transition-colors">
      {/* App Branding */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-md shadow-indigo-500/10">
          <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
            <Sparkles className="w-5.5 h-5.5 text-indigo-400" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-slate-900 dark:text-white text-base tracking-tight leading-none">
              Gemma Offline AI
            </h1>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              100% Client WebGPU
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 hidden sm:block">
            Google Gemma モデル完全ローカル推論スタジオ
          </p>
        </div>
      </div>

      {/* Center & Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Model Picker Trigger Badge */}
        <button
          onClick={onOpenModelModal}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
            isEngineLoaded
              ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50'
              : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800 hover:bg-amber-100'
          }`}
          title="モデルの切り替えとWebGPUへのロード"
        >
          <Cpu className="w-4 h-4 text-indigo-500" />
          <span className="max-w-[130px] sm:max-w-[200px] truncate font-semibold">
            {selectedModel.name}
          </span>
          {isLoadingEngine ? (
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
          ) : isEngineLoaded ? (
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          ) : (
            <span className="text-[10px] bg-slate-200 dark:bg-slate-700 px-1 rounded">未ロード</span>
          )}
        </button>

        {/* Offline / WebGPU Status Button */}
        <button
          onClick={onOpenDiagnostics}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition"
          title="WebGPU・ストレージ・オフライン状態の診断"
        >
          {webGpuStatus.isOnline ? (
            <Wifi className="w-3.5 h-3.5 text-emerald-500" />
          ) : (
            <WifiOff className="w-3.5 h-3.5 text-amber-500" />
          )}
          <span className="hidden md:inline">
            {webGpuStatus.isOnline ? 'オンライン (キャッシュ中)' : 'オフライン動作中'}
          </span>
          <HardDrive className="w-3.5 h-3.5 ml-0.5 text-slate-400" />
        </button>

        {/* Settings button */}
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          title="生成ハイパーパラメータ・システムプロンプト設定"
        >
          <Settings className="w-4.5 h-4.5" />
        </button>
      </div>
    </header>
  );
};
