import React, { useState } from 'react';
import { Plus, MessageSquare, Trash2, Edit2, Check, X, Sparkles, Download, Layers } from 'lucide-react';
import { ChatSession } from '../types';
import { PROMPT_TEMPLATES, PromptTemplate } from '../data/promptTemplates';

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
  onRenameSession: (id: string, newTitle: string) => void;
  onSelectTemplate: (template: PromptTemplate) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onRenameSession,
  onSelectTemplate,
  isOpenMobile,
  onCloseMobile,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [activeTab, setActiveTab] = useState<'chats' | 'templates'>('chats');

  const handleStartRename = (session: ChatSession, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(session.id);
    setEditTitle(session.title);
  };

  const handleSaveRename = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      onRenameSession(id, editTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col transition-transform duration-200 ease-in-out md:static md:translate-x-0 ${
        isOpenMobile ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* Top Action Header */}
      <div className="p-4 border-b border-slate-800 space-y-3">
        <button
          onClick={() => {
            onNewSession();
            onCloseMobile();
          }}
          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transition-all transform active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          新規 Gemma チャットを開始
        </button>

        {/* Tab switcher */}
        <div className="flex rounded-lg bg-slate-800/80 p-1 text-xs">
          <button
            onClick={() => setActiveTab('chats')}
            className={`flex-1 py-1.5 rounded-md font-semibold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'chats'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            履歴 ({sessions.length})
          </button>
          <button
            onClick={() => setActiveTab('templates')}
            className={`flex-1 py-1.5 rounded-md font-semibold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'templates'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            プロンプト集
          </button>
        </div>
      </div>

      {/* Sessions List */}
      {activeTab === 'chats' ? (
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {sessions.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-xs px-4">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
              チャット履歴がありません。<br />「新規チャット」ボタンを押して開始しましょう。
            </div>
          ) : (
            sessions.map((session) => {
              const isActive = session.id === activeSessionId;
              const isEditing = session.id === editingId;

              return (
                <div
                  key={session.id}
                  onClick={() => {
                    onSelectSession(session.id);
                    onCloseMobile();
                  }}
                  className={`group relative flex items-center justify-between p-2.5 rounded-xl text-xs font-medium cursor-pointer transition ${
                    isActive
                      ? 'bg-slate-800 text-white border border-slate-700'
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden flex-1 min-w-0 pr-2">
                    <MessageSquare className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                    {isEditing ? (
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="bg-slate-950 border border-indigo-500 rounded px-1.5 py-0.5 text-xs text-white focus:outline-none w-full"
                        autoFocus
                      />
                    ) : (
                      <span className="truncate">{session.title || '新しいチャット'}</span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                    {isEditing ? (
                      <button
                        onClick={(e) => handleSaveRename(session.id, e)}
                        className="p-1 hover:text-emerald-400"
                        title="保存"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        onClick={(e) => handleStartRename(session, e)}
                        className="p-1 hover:text-indigo-400"
                        title="名前変更"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm('このチャット履歴を削除しますか？')) {
                          onDeleteSession(session.id);
                        }
                      }}
                      className="p-1 hover:text-rose-400"
                      title="削除"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* Prompt Library Drawer */
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <p className="text-[11px] text-slate-400 px-1 font-semibold uppercase tracking-wider">
            実用的おすすめテンプレート
          </p>
          {PROMPT_TEMPLATES.map((tmpl) => (
            <div
              key={tmpl.id}
              onClick={() => {
                onSelectTemplate(tmpl);
                onCloseMobile();
              }}
              className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800 hover:border-indigo-500/50 cursor-pointer transition space-y-1 group"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-200 group-hover:text-indigo-300">
                <span>{tmpl.title}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-700 text-slate-400">
                  {tmpl.category}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 line-clamp-2">
                {tmpl.prompt}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Footer info */}
      <div className="p-3 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
        <span>Gemma 2 WebGPU LLM</span>
        <span className="text-emerald-500 font-mono text-[10px]">v1.0 (WebLLM)</span>
      </div>
    </aside>
  );
};
