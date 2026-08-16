import React, { useState } from 'react';
import { Sliders, X, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';

interface SettingsModalProps {
  temperature: number;
  topP: number;
  systemPrompt: string;
  onSave: (settings: { temperature: number; topP: number; systemPrompt: string }) => void;
  onClose: () => void;
}

const SYSTEM_PROMPT_PRESETS = [
  {
    name: '標準日本語AIアシスタント',
    prompt: 'あなたは優秀で親切な日本語AIアシスタントです。質問に対して分かりやすく丁寧かつ的確に回答してください。',
  },
  {
    name: 'コード＆技術プロフェッショナル',
    prompt: 'あなたは熟練のフルスタックエンジニアです。プログラミングの質問に対して、動作するTypeScript/Pythonコードの例とベストプラクティスを添えて技術的に正確に回答してください。',
  },
  {
    name: '要約・文章推敲のプロ',
    prompt: 'あなたはプロのライター・文章校正者です。ユーザーから提示されたテキストの要約、誤字脱字の訂正、および読みやすい表現へのリライトを行ってください。',
  },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  temperature: initialTemp,
  topP: initialTopP,
  systemPrompt: initialSystemPrompt,
  onSave,
  onClose,
}) => {
  const [temperature, setTemperature] = useState(initialTemp);
  const [topP, setTopP] = useState(initialTopP);
  const [systemPrompt, setSystemPrompt] = useState(initialSystemPrompt);

  const handleApply = () => {
    onSave({ temperature, topP, systemPrompt });
    onClose();
  };

  const handleResetDefaults = () => {
    setTemperature(0.7);
    setTopP(0.9);
    setSystemPrompt('あなたは優秀で親切な日本語AIアシスタントです。質問に対して分かりやすく丁寧かつ的確に回答してください。');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              生成設定 ＆ システムプロンプト
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Temperature Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-slate-800 dark:text-slate-200">
                Temperature (創造性・多様性): <span className="text-indigo-600 dark:text-indigo-400 font-mono">{temperature.toFixed(2)}</span>
              </span>
              <span className="text-[11px] text-slate-400">
                {temperature < 0.3 ? '厳密・事実重視' : temperature > 1.0 ? '独創的・ランダム' : 'バランス標準'}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1.5"
              step="0.05"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>

          {/* Top_P Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-slate-800 dark:text-slate-200">
                Top P (確率しきい値): <span className="text-indigo-600 dark:text-indigo-400 font-mono">{topP.toFixed(2)}</span>
              </span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={topP}
              onChange={(e) => setTopP(parseFloat(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>

          {/* System Prompt Editor */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                システムプロンプト (ペルソナ定義)
              </label>
            </div>

            {/* Presets */}
            <div className="flex flex-wrap gap-1.5 pb-1">
              {SYSTEM_PROMPT_PRESETS.map((p) => (
                <button
                  key={p.name}
                  onClick={() => setSystemPrompt(p.prompt)}
                  className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                >
                  {p.name}
                </button>
              ))}
            </div>

            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={4}
              className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
              placeholder="システムプロンプトを入力..."
            />
          </div>

          {/* Reset button */}
          <div className="pt-2 flex justify-between items-center">
            <button
              onClick={handleResetDefaults}
              className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 初期設定に戻す
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold transition"
          >
            キャンセル
          </button>
          <button
            onClick={handleApply}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition shadow-sm"
          >
            設定を保存
          </button>
        </div>
      </div>
    </div>
  );
};
