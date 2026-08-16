import React, { useEffect, useState } from 'react';
import { ShieldAlert, CheckCircle2, Cpu, WifiOff, Wifi, HardDrive, Trash2, X, RefreshCw, Zap } from 'lucide-react';
import { WebGPUStatus } from '../types';
import { getStorageEstimate, unloadCurrentEngine } from '../services/webllmEngine';

interface WebGpuDiagnosticCardProps {
  webGpuStatus: WebGPUStatus;
  onClose: () => void;
  onSelectSimulatedMode: () => void;
}

export const WebGpuDiagnosticCard: React.FC<WebGpuDiagnosticCardProps> = ({
  webGpuStatus,
  onClose,
  onSelectSimulatedMode,
}) => {
  const [storageInfo, setStorageInfo] = useState<{ usageMB: number; quotaMB: number } | null>(null);
  const [isClearing, setIsClearing] = useState(false);
  const [clearMessage, setClearMessage] = useState<string | null>(null);

  const refreshStorage = async () => {
    const est = await getStorageEstimate();
    setStorageInfo(est);
  };

  useEffect(() => {
    refreshStorage();
  }, []);

  const handleClearCache = async () => {
    if (!confirm('ブラウザのCache API/IndexedDBに保存されたGemmaモデルデータを削除しますか？次回利用時に再ダウンロードが必要になります。')) {
      return;
    }
    setIsClearing(true);
    setClearMessage(null);
    try {
      await unloadCurrentEngine();
      if ('caches' in window) {
        const keys = await caches.keys();
        for (const key of keys) {
          if (key.includes('webllm') || key.includes('mlc') || key.includes('gemma')) {
            await caches.delete(key);
          }
        }
      }
      setClearMessage('モデルキャッシュを正常に消去しました。');
      await refreshStorage();
    } catch (err: any) {
      setClearMessage(`キャッシュ消去エラー: ${err.message}`);
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              WebGPU ＆ オフライン環境診断
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* WebGPU Hardware Status */}
          <div
            className={`p-4 rounded-xl border ${
              webGpuStatus.supported
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-950 dark:text-emerald-200'
                : 'bg-amber-500/10 border-amber-500/20 text-amber-950 dark:text-amber-200'
            }`}
          >
            <div className="flex items-start gap-3">
              {webGpuStatus.supported ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <h4 className="font-semibold text-sm">
                  {webGpuStatus.supported ? 'WebGPU アクセラレーション利用可能' : 'WebGPU 未検出 / 非対応'}
                </h4>
                <p className="text-xs opacity-90 leading-relaxed">
                  {webGpuStatus.supported
                    ? `使用中GPU: ${webGpuStatus.adapterInfo || 'WebGPU Compatible Adapter'}`
                    : webGpuStatus.error}
                </p>
                {!webGpuStatus.supported && (
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        onSelectSimulatedMode();
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      WebGPU不要のシミュレーションデモモードを起動
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Network Connection Status */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {webGpuStatus.isOnline ? (
                  <Wifi className="w-5 h-5 text-blue-500" />
                ) : (
                  <WifiOff className="w-5 h-5 text-amber-500" />
                )}
                <div>
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                    {webGpuStatus.isOnline ? 'ネットワーク接続中 (初回ダウンロード可)' : 'オフラインモード (キャッシュ起動可)'}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {webGpuStatus.isOnline
                      ? 'モデル未ダウンロードの場合はネットワーク接続が必要です。一度保存されたモデルは完全オフラインで機能します。'
                      : '通信切断中でも保存済み Gemma モデルで快適にAIチャットを利用できます。'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Browser Storage & Cache Manager */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-purple-500" />
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                  ブラウザストレージ使用量
                </h4>
              </div>
              <button
                onClick={refreshStorage}
                className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                title="再読み込み"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {storageInfo ? (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span>保存済みデータ・モデル容量:</span>
                  <span className="font-mono font-semibold">{storageInfo.usageMB} MB / 最大 {storageInfo.quotaMB} MB</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-600 h-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (storageInfo.usageMB / storageInfo.quotaMB) * 100)}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">ストレージ情報を取得中...</p>
            )}

            {clearMessage && (
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{clearMessage}</p>
            )}

            <div className="pt-2 flex justify-end">
              <button
                onClick={handleClearCache}
                disabled={isClearing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200 dark:border-rose-900 transition disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {isClearing ? '消去処理中...' : 'Gemma モデルキャッシュをクリア'}
              </button>
            </div>
          </div>

          {/* Privacy Note */}
          <div className="p-3.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 text-xs text-indigo-900 dark:text-indigo-300 leading-relaxed">
            💡 **セキュリティ・プライバシー保証**: Gemma モデルの計算はすべてお使いのPCのGPU/メモリ内で処理されます。送信データはゼロであり、サーバーレス・完全プライベートです。
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold transition"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};
