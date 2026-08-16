import React, { useState, useEffect, useRef } from 'react';
import { Menu, Sparkles, MessageSquare, Cpu, WifiOff, Download, ShieldCheck, Zap, AlertCircle } from 'lucide-react';
import {
  ChatSession,
  ChatMessage,
  GemmaModelId,
  WebGPUStatus,
  ModelLoadProgress,
} from './types';
import {
  checkWebGPUSupport,
  loadModel,
  generateStreamingResponse,
  MODEL_OPTIONS,
} from './services/webllmEngine';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ChatMessageItem } from './components/ChatMessageItem';
import { ChatInput } from './components/ChatInput';
import { ModelSelectorModal } from './components/ModelSelectorModal';
import { WebGpuDiagnosticCard } from './components/WebGpuDiagnosticCard';
import { SettingsModal } from './components/SettingsModal';
import { PromptTemplate } from './data/promptTemplates';

const STORAGE_KEY_SESSIONS = 'gemma_offline_chat_sessions';
const STORAGE_KEY_SETTINGS = 'gemma_offline_chat_settings';

export default function App() {
  // Session State
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SESSIONS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse saved sessions:', e);
    }
    const defaultId = 'session_' + Date.now();
    return [
      {
        id: defaultId,
        title: 'ウェルカムガイド',
        modelId: 'gemma-2-2b-it-q4f16_1-MLC',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messages: [
          {
            id: 'welcome_1',
            role: 'assistant',
            content: `### 🚀 Gemma Offline AI Studio へようこそ！

このアプリは **Google Gemma 2** モデルをブラウザ内部で WebGPU を用いて推論を行う **100% オフライン＆プライベート AI チャットアプリ** です。

#### 🔒 主な特長:
1. **完全ローカル推論**: プロンプトや入力データは一切外部サーバーに送信されません。
2. **高速 WebGPU アクセラレーション**: お使いのグラフィックカード (VRAM) で高速にテキスト生成します。
3. **オフライン対応**: 初回モデルダウンロード後は、インターネット通信なしで動作します。

---
💡 **使い始めるには:**
上部の **「モデルを選択」** ボタン、または下のメッセージ入力欄からモデル（Google Gemma 2 2B 等）を WebGPU にロードしてください。
(※ WebGPU非対応環境やテスト用の **⚡ Gemma インスタント・デモモード** も選択可能です)`,
            timestamp: Date.now(),
          },
        ],
      },
    ];
  });

  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    return sessions[0]?.id || null;
  });

  // Model & Engine State
  const [currentModelId, setCurrentModelId] = useState<GemmaModelId>('gemma-2-2b-it-q4f16_1-MLC');
  const [isEngineLoaded, setIsEngineLoaded] = useState(false);
  const [isLoadingEngine, setIsLoadingEngine] = useState(false);
  const [loadProgress, setLoadProgress] = useState<ModelLoadProgress | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // WebGPU & Diagnostics State
  const [webGpuStatus, setWebGpuStatus] = useState<WebGPUStatus>({
    supported: false,
    isOnline: navigator.onLine,
  });

  // Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Settings State
  const [temperature, setTemperature] = useState(0.7);
  const [topP, setTopP] = useState(0.9);
  const [systemPrompt, setSystemPrompt] = useState(
    'あなたは優秀で親切な日本語AIアシスタントです。質問に対して分かりやすく丁寧かつ的確に回答してください。'
  );

  // UI Modals & Drawers State
  const [showModelModal, setShowModelModal] = useState(false);
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isOpenMobileSidebar, setIsOpenMobileSidebar] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Save sessions to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
    } catch (e) {
      console.error('Failed to save sessions:', e);
    }
  }, [sessions]);

  // Initial WebGPU Check & Online status listener
  useEffect(() => {
    const initWebGPU = async () => {
      const status = await checkWebGPUSupport();
      setWebGpuStatus(status);
    };
    initWebGPU();

    const handleOnline = () => setWebGpuStatus((prev) => ({ ...prev, isOnline: true }));
    const handleOffline = () => setWebGpuStatus((prev) => ({ ...prev, isOnline: false }));

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Scroll to bottom on new messages
  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages, isGenerating]);

  // Load Model Handler
  const handleLoadModel = async (modelId: GemmaModelId) => {
    setCurrentModelId(modelId);
    setIsLoadingEngine(true);
    setLoadError(null);
    setLoadProgress({ progress: 0, text: 'モデルデータ初期化中...' });

    try {
      await loadModel(modelId, (progress) => {
        setLoadProgress(progress);
      });
      setIsEngineLoaded(true);
      setShowModelModal(false);
    } catch (err: any) {
      console.error('Load model error:', err);
      setLoadError(err?.message || 'モデルの読み込みに失敗しました。');
      setIsEngineLoaded(false);
    } finally {
      setIsLoadingEngine(false);
    }
  };

  // Create New Session
  const handleNewSession = () => {
    const newSession: ChatSession = {
      id: 'session_' + Date.now(),
      title: '新しいチャット',
      modelId: currentModelId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  };

  // Delete Session
  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== id);
      if (activeSessionId === id) {
        setActiveSessionId(filtered[0]?.id || null);
      }
      return filtered;
    });
  };

  // Rename Session
  const handleRenameSession = (id: string, newTitle: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title: newTitle, updatedAt: Date.now() } : s))
    );
  };

  // Stop Generation
  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsGenerating(false);
  };

  // Send Message & Generate Response
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isGenerating) return;

    let targetSessionId = activeSessionId;

    // もしセッションがなければ自動作成
    if (!targetSessionId) {
      const newS: ChatSession = {
        id: 'session_' + Date.now(),
        title: text.slice(0, 20),
        modelId: currentModelId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messages: [],
      };
      setSessions([newS]);
      setActiveSessionId(newS.id);
      targetSessionId = newS.id;
    }

    // モデルが未ロードなら自動でロードダイアログを開く
    if (!isEngineLoaded) {
      setShowModelModal(true);
      return;
    }

    const userMsg: ChatMessage = {
      id: 'msg_u_' + Date.now(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    const assistantMsgId = 'msg_a_' + Date.now();
    const assistantMsgPlaceholder: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    // メッセージの追加 & チャットタイトルの更新（初回時）
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === targetSessionId) {
          const isFirstUserMsg = s.messages.filter((m) => m.role === 'user').length === 0;
          return {
            ...s,
            title: isFirstUserMsg ? text.slice(0, 24) : s.title,
            updatedAt: Date.now(),
            messages: [...s.messages, userMsg, assistantMsgPlaceholder],
          };
        }
        return s;
      })
    );

    setIsGenerating(true);
    abortControllerRef.current = new AbortController();

    // 最新のメッセージリストを生成してLLMに入力
    const currentSessionMessages =
      sessions.find((s) => s.id === targetSessionId)?.messages || [];
    const formattedMessages = [
      { role: 'system' as const, content: systemPrompt },
      ...currentSessionMessages.map((m) => ({ role: m.role, content: m.content })),
      { role: 'user' as const, content: text },
    ];

    try {
      await generateStreamingResponse(formattedMessages, {
        modelId: currentModelId,
        temperature,
        top_p: topP,
        signal: abortControllerRef.current.signal,
        onToken: (_token, fullText, stats) => {
          setSessions((prev) =>
            prev.map((s) => {
              if (s.id === targetSessionId) {
                return {
                  ...s,
                  messages: s.messages.map((m) =>
                    m.id === assistantMsgId
                      ? {
                          ...m,
                          content: fullText,
                          tokensPerSec: stats.tokensPerSec,
                          totalTokens: stats.totalTokens,
                          generationTimeMs: stats.elapsedMs,
                        }
                      : m
                  ),
                };
              }
              return s;
            })
          );
        },
      });
    } catch (err: any) {
      console.error('Generation error:', err);
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === targetSessionId) {
            return {
              ...s,
              messages: s.messages.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      content: `⚠️ 生成中にエラーが発生しました: ${err?.message || err}`,
                    }
                  : m
              ),
            };
          }
          return s;
        })
      );
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans">
      {/* Sidebar (Desktop & Mobile Drawer) */}
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={(id) => setActiveSessionId(id)}
        onNewSession={handleNewSession}
        onDeleteSession={handleDeleteSession}
        onRenameSession={handleRenameSession}
        onSelectTemplate={(tmpl) => {
          if (tmpl.systemPrompt) {
            setSystemPrompt(tmpl.systemPrompt);
          }
          handleSendMessage(tmpl.prompt);
        }}
        isOpenMobile={isOpenMobileSidebar}
        onCloseMobile={() => setIsOpenMobileSidebar(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative min-w-0">
        {/* Header Bar */}
        <div className="flex items-center">
          <button
            onClick={() => setIsOpenMobileSidebar(true)}
            className="md:hidden p-3 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
            title="メニューを開く"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <Header
              currentModelId={currentModelId}
              webGpuStatus={webGpuStatus}
              isEngineLoaded={isEngineLoaded}
              isLoadingEngine={isLoadingEngine}
              onOpenModelModal={() => setShowModelModal(true)}
              onOpenSettings={() => setShowSettings(true)}
              onOpenDiagnostics={() => setShowDiagnostics(true)}
            />
          </div>
        </div>

        {/* Chat History View */}
        <div className="flex-1 overflow-y-auto">
          {activeSession && activeSession.messages.length > 0 ? (
            <div className="pb-8">
              {activeSession.messages.map((msg, index) => (
                <ChatMessageItem
                  key={msg.id}
                  message={msg}
                  isStreaming={isGenerating && index === activeSession.messages.length - 1}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          ) : (
            /* Empty Chat State */
            <div className="h-full flex flex-col items-center justify-center p-6 text-center max-w-xl mx-auto space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 p-0.5 shadow-xl shadow-indigo-500/20">
                <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-indigo-400" />
                </div>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Gemma WebGPU チャットを開始
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                モデルを選択して読み込むと、すべてのテキスト生成が端末内のローカルGPUで処理されます。下の入力欄から質問を送ってください。
              </p>

              <button
                onClick={() => setShowModelModal(true)}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md flex items-center gap-2 transition"
              >
                <Download className="w-4 h-4" />
                Gemma モデルを選択・ロード
              </button>
            </div>
          )}
        </div>

        {/* Chat Input Bar */}
        <ChatInput
          onSendMessage={handleSendMessage}
          onStopGeneration={handleStopGeneration}
          isGenerating={isGenerating}
          isEngineLoaded={isEngineLoaded}
          onLoadModelClick={() => setShowModelModal(true)}
          onSelectTemplate={(tmpl) => {
            if (tmpl.systemPrompt) {
              setSystemPrompt(tmpl.systemPrompt);
            }
          }}
          systemPrompt={systemPrompt}
          onOpenSettings={() => setShowSettings(true)}
        />
      </div>

      {/* Model Selector Modal */}
      {showModelModal && (
        <ModelSelectorModal
          currentModelId={currentModelId}
          isEngineLoaded={isEngineLoaded}
          isLoadingEngine={isLoadingEngine}
          loadProgress={loadProgress}
          loadError={loadError}
          onSelectAndLoadModel={handleLoadModel}
          onClose={() => setShowModelModal(false)}
        />
      )}

      {/* WebGPU Hardware Diagnostics Modal */}
      {showDiagnostics && (
        <WebGpuDiagnosticCard
          webGpuStatus={webGpuStatus}
          onClose={() => setShowDiagnostics(false)}
          onSelectSimulatedMode={() => handleLoadModel('demo-simulated-gemma')}
        />
      )}

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          temperature={temperature}
          topP={topP}
          systemPrompt={systemPrompt}
          onSave={({ temperature: t, topP: p, systemPrompt: sys }) => {
            setTemperature(t);
            setTopP(p);
            setSystemPrompt(sys);
          }}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
