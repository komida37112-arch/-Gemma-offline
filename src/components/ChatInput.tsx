import React, { useState, useRef, useEffect } from 'react';
import { Send, Square, Sparkles, ChevronDown, CornerDownLeft, AlertCircle, Play } from 'lucide-react';
import { PROMPT_TEMPLATES, PromptTemplate } from '../data/promptTemplates';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  onStopGeneration: () => void;
  isGenerating: boolean;
  isEngineLoaded: boolean;
  onLoadModelClick: () => void;
  onSelectTemplate: (template: PromptTemplate) => void;
  systemPrompt?: string;
  onOpenSettings: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  onStopGeneration,
  isGenerating,
  isEngineLoaded,
  onLoadModelClick,
  onSelectTemplate,
  systemPrompt,
  onOpenSettings,
}) => {
  const [input, setInput] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [input]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isGenerating) return;

    if (!isEngineLoaded) {
      onLoadModelClick();
      return;
    }

    onSendMessage(input.trim());
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleTemplateClick = (tmpl: PromptTemplate) => {
    setInput(tmpl.prompt);
    onSelectTemplate(tmpl);
    setShowTemplates(false);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  return (
    <div className="p-3 sm:p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 sticky bottom-0 z-20">
      <div className="max-w-4xl mx-auto space-y-2">
        {/* Quick Suggestion Pills */}
        {!input && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
            <span className="text-[11px] font-semibold text-slate-400 shrink-0 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> クイック入力:
            </span>
            {PROMPT_TEMPLATES.slice(0, 4).map((tmpl) => (
              <button
                key={tmpl.id}
                onClick={() => handleTemplateClick(tmpl)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs transition border border-slate-200 dark:border-slate-700"
              >
                {tmpl.title}
              </button>
            ))}
          </div>
        )}

        {/* Engine Unloaded Warning */}
        {!isEngineLoaded && (
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-xs flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Gemma WebGPU モデルが未ロードです。チャット送信時に自動ロードが開始されます。</span>
            </div>
            <button
              onClick={onLoadModelClick}
              className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs transition shrink-0 flex items-center gap-1"
            >
              <Play className="w-3 h-3 fill-current" /> ロードを開始
            </button>
          </div>
        )}

        {/* Input Box Wrapper */}
        <div className="relative rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition shadow-sm">
          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isEngineLoaded
                ? 'Gemmaモデルに質問・メッセージを入力 (Shift + Enter で改行)...'
                : 'モデル未ロード中: メッセージを入力して送信するとモデル選択モーダルが開きます...'
            }
            rows={1}
            className="w-full px-4 pt-3.5 pb-10 bg-transparent text-slate-900 dark:text-white placeholder-slate-400 text-sm resize-none focus:outline-none min-h-[52px]"
          />

          {/* Bottom Bar Controls inside Textarea */}
          <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between">
            {/* Template Dropdown Toggle */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowTemplates(!showTemplates)}
                className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                <span>テンプレート</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {/* Popup Templates Menu */}
              {showTemplates && (
                <div className="absolute bottom-8 left-0 z-40 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-2 space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 px-2 py-1 uppercase tracking-wider">
                    プロンプトテンプレート
                  </div>
                  {PROMPT_TEMPLATES.map((tmpl) => (
                    <button
                      key={tmpl.id}
                      onClick={() => handleTemplateClick(tmpl)}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between transition"
                    >
                      <span>{tmpl.title}</span>
                      <span className="text-[10px] text-slate-400">{tmpl.category}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Action Button (Send / Stop) */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 hidden sm:inline flex items-center gap-1">
                <CornerDownLeft className="w-3 h-3" /> 送信
              </span>
              {isGenerating ? (
                <button
                  type="button"
                  onClick={onStopGeneration}
                  className="p-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition shadow-sm"
                  title="生成を中断"
                >
                  <Square className="w-4 h-4 fill-current" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSubmit()}
                  disabled={!input.trim()}
                  className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white transition shadow-sm"
                  title="送信"
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
