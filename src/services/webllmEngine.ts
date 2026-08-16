import { CreateMLCEngine, MLCEngine, InitProgressReport } from '@mlc-ai/web-llm';
import { GemmaModelId, ModelOption, WebGPUStatus, ModelLoadProgress } from '../types';

export const MODEL_OPTIONS: ModelOption[] = [
  {
    id: 'gemma-2-2b-it-q4f16_1-MLC',
    name: 'Gemma 2 2B Instruct (Q4_F16)',
    size: '~1.4 GB',
    vram: '3 GB+',
    family: 'Gemma',
    recommended: true,
    description: 'Google最新 Gemma 2 の20億パラメータ軽量モデル。日本語・コードの記述力と応答品質のバランスが最高。',
  },
  {
    id: 'gemma-2b-it-q4f16_1-MLC',
    name: 'Gemma 1 2B Instruct (Q4_F16)',
    size: '~1.3 GB',
    vram: '3 GB+',
    family: 'Gemma',
    recommended: false,
    description: 'Google Gemma 初代 2B モデル。標準的なプロンプト応答に対応。',
  },
  {
    id: 'gemma-2-2b-it-q4f32_1-MLC',
    name: 'Gemma 2 2B Instruct (Q4_F32)',
    size: '~1.8 GB',
    vram: '4 GB+',
    family: 'Gemma',
    recommended: false,
    description: 'Gemma 2 の高精度32bit量子化版。精度重視の場合におすすめ。',
  },
  {
    id: 'SmolLM2-135M-Instruct-q4f16_1-MLC',
    name: 'SmolLM2 135M Instruct',
    size: '~100 MB',
    vram: '1 GB+',
    family: 'SmolLM',
    recommended: false,
    description: '超軽量1.35億パラメータ。瞬時にダウンロード完了し、低スペックPCでも高速動作。テストに最適。',
  },
  {
    id: 'SmolLM2-360M-Instruct-q4f16_1-MLC',
    name: 'SmolLM2 360M Instruct',
    size: '~250 MB',
    vram: '1.5 GB+',
    family: 'SmolLM',
    recommended: false,
    description: '軽量3.6億パラメータ。ダウンロードが速く安定した英語・基本会話が可能。',
  },
  {
    id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC',
    name: 'Llama 3.2 1B Instruct',
    size: '~750 MB',
    vram: '2 GB+',
    family: 'Llama',
    recommended: false,
    description: 'Meta開発の10億パラメータモデル。高速かつ高い会話能力。',
  },
  {
    id: 'demo-simulated-gemma',
    name: '⚡ Gemma インスタント・デモモード (シミュレータ)',
    size: '0 MB',
    vram: '不要',
    family: 'Demo',
    recommended: false,
    description: 'モデル等のダウンロードなしにGemmaの日本語応答と思考プロセスを即座に体験できるテストモード。',
  },
];

let engineInstance: MLCEngine | null = null;
let currentLoadedModel: GemmaModelId | null = null;

/**
 * WebGPUサポート状況を検証
 */
export async function checkWebGPUSupport(): Promise<WebGPUStatus> {
  const isOnline = navigator.onLine;
  if (!('gpu' in navigator)) {
    return {
      supported: false,
      error: 'お使いのブラウザは WebGPU に対応していません。Chrome 113+ または Edge 113+ を推奨します。',
      isOnline,
    };
  }

  try {
    const adapter = await (navigator as any).gpu.requestAdapter();
    if (!adapter) {
      return {
        supported: false,
        error: 'WebGPU アダプターが見つかりませんでした。GPUドライバーまたは環境設定をご確認ください。',
        isOnline,
      };
    }
    const info = adapter.info ? `${adapter.info.vendor} ${adapter.info.architecture || adapter.info.device}` : 'WebGPU Supported GPU';
    return {
      supported: true,
      adapterInfo: info,
      isOnline,
    };
  } catch (err: any) {
    return {
      supported: false,
      error: `WebGPU の初期化エラー: ${err?.message || err}`,
      isOnline,
    };
  }
}

/**
 * WebLLMエンジンのロード
 */
export async function loadModel(
  modelId: GemmaModelId,
  onProgress: (progress: ModelLoadProgress) => void
): Promise<MLCEngine | 'simulated'> {
  if (modelId === 'demo-simulated-gemma') {
    currentLoadedModel = 'demo-simulated-gemma';
    onProgress({ progress: 1, text: 'インスタントデモモード（準備完了）' });
    return 'simulated';
  }

  // もし既に同じモデルがロードされていれば再利用
  if (engineInstance && currentLoadedModel === modelId) {
    onProgress({ progress: 1, text: 'モデルはロード済みです' });
    return engineInstance;
  }

  // 以前のエンジンをアンロード
  if (engineInstance) {
    try {
      await engineInstance.unload();
    } catch (e) {
      console.warn('Engine unload warning:', e);
    }
    engineInstance = null;
  }

  const initProgressCallback = (report: InitProgressReport) => {
    onProgress({
      progress: report.progress,
      text: report.text,
    });
  };

  try {
    engineInstance = await CreateMLCEngine(modelId, {
      initProgressCallback,
      logLevel: 'WARN',
    });
    currentLoadedModel = modelId;
    return engineInstance;
  } catch (error: any) {
    console.error('Failed to load WebLLM model:', error);
    throw new Error(`モデル [${modelId}] のロードに失敗しました: ${error?.message || error}`);
  }
}

/**
 * テキスト生成（ストリーミング）
 */
export async function generateStreamingResponse(
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>,
  options: {
    modelId: GemmaModelId;
    temperature?: number;
    top_p?: number;
    onToken: (token: string, fullText: string, stats: { tokensPerSec: number; totalTokens: number; elapsedMs: number }) => void;
    signal?: AbortSignal;
  }
) {
  const { modelId, temperature = 0.7, top_p = 0.9, onToken, signal } = options;

  const startTime = Date.now();
  let accumulatedText = '';
  let totalTokens = 0;

  if (modelId === 'demo-simulated-gemma') {
    // 擬似 Gemma 応答シミュレータ (WebGPU非対応環境やテスト用)
    const lastUserMessage = messages[messages.length - 1]?.content || 'こんにちは';
    
    // ガイド用日本語応答ジェネレータ
    const mockResponse = generateSimulatedGemmaResponse(lastUserMessage);
    const chunks = mockResponse.split(/(.{1,3})/g).filter(Boolean);

    for (let i = 0; i < chunks.length; i++) {
      if (signal?.aborted) break;
      await new Promise((resolve) => setTimeout(resolve, 35));
      accumulatedText += chunks[i];
      totalTokens += 1;
      const elapsedMs = Date.now() - startTime;
      const tokensPerSec = Math.round((totalTokens / (elapsedMs / 1000)) * 10) / 10;

      onToken(chunks[i], accumulatedText, {
        tokensPerSec: tokensPerSec || 28.5,
        totalTokens,
        elapsedMs,
      });
    }
    return accumulatedText;
  }

  if (!engineInstance || currentLoadedModel !== modelId) {
    throw new Error('モデルがロードされていません。先に「モデルをロード」を押してください。');
  }

  const completion = await engineInstance.chat.completions.create({
    messages,
    temperature,
    top_p,
    stream: true,
    stream_options: { include_usage: true },
  });

  for await (const chunk of completion) {
    if (signal?.aborted) {
      await engineInstance.interruptGenerate();
      break;
    }
    const delta = chunk.choices[0]?.delta?.content || '';
    if (delta) {
      accumulatedText += delta;
      totalTokens += 1;
      const elapsedMs = Date.now() - startTime;
      const tokensPerSec = Math.round((totalTokens / (elapsedMs / 1000)) * 10) / 10;
      onToken(delta, accumulatedText, {
        tokensPerSec,
        totalTokens,
        elapsedMs,
      });
    }
  }

  return accumulatedText;
}

/**
 * 現在のロードモデルを破棄しメモリ解放
 */
export async function unloadCurrentEngine() {
  if (engineInstance) {
    try {
      await engineInstance.unload();
    } catch (e) {
      console.error('Unload error:', e);
    }
    engineInstance = null;
  }
  currentLoadedModel = null;
}

/**
 * ブラウザストレージの使用量を取得
 */
export async function getStorageEstimate() {
  if (navigator.storage && navigator.storage.estimate) {
    const estimate = await navigator.storage.estimate();
    return {
      usageMB: Math.round(((estimate.usage || 0) / (1024 * 1024)) * 10) / 10,
      quotaMB: Math.round(((estimate.quota || 0) / (1024 * 1024)) * 10) / 10,
    };
  }
  return null;
}

/**
 * シミュレーション Gemma 応答生成器（デモ・テスト用）
 */
function generateSimulatedGemmaResponse(prompt: string): string {
  const p = prompt.toLowerCase();
  if (p.includes('こんにちは') || p.includes('hello') || p.includes('はじめまして')) {
    return `こんにちは！私は Google Gemma モデル (オフラインWebGPU AI) です。

ブラウザ内部で全処理を実行しているため、**インターネット通信なしで完全プライベート**に質問への回答やテキスト生成が可能です。

どんなことについてお手伝いしましょうか？
- 📝 文章作成や要約・翻訳
- 💻 プログラミングコードの生成や修正
- 💡 アイデア出し・ブレインストーミング`;
  }

  if (p.includes('コード') || p.includes('code') || p.includes('javascript') || p.includes('python') || p.includes('react')) {
    return `Gemma オフラインモデルによるコード例です：

\`\`\`typescript
// Gemma 2 2B WebGPU Inference Example
import { CreateMLCEngine } from "@mlc-ai/web-llm";

async function runLocalGemma() {
  // ブラウザのWebGPUキャッシュからGemma 2 2Bを読み込み
  const engine = await CreateMLCEngine("gemma-2-2b-it-q4f16_1-MLC");
  
  const response = await engine.chat.completions.create({
    messages: [{ role: "user", content: "Reactのカスタムフック作成例を教えて" }],
    temperature: 0.7,
  });

  console.log(response.choices[0].message.content);
}
\`\`\`

WebGPUを介してローカルグラフィックカード（VRAM）で推論されているため、レスポンス速度が非常に高速です！`;
  }

  if (p.includes('オフライン') || p.includes('プライバシー') || p.includes('仕組み')) {
    return `### 🔒 Gemma オフラインAIの仕組みと特徴

1. **完全ローカル推論**:
   モデル重みファイル（例: \`gemma-2-2b-it-q4f16_1-MLC\`）は一度ブラウザの Cache API / IndexedDB に保存されます。

2. **WebGPU アクセラレーション**:
   Google Chrome や Microsoft Edge の WebGPU 機能を使って、お使いのグラフィックボード（NVIDIA, AMD, Apple Silicon M1/M2/M3, Intel GPU）で高速行列計算を行います。

3. **機密性の確保**:
   入力したプロンプトや出力結果は一切外部サーバーに送信されません。機密文書の作成やオフライン環境での作業に最適です！`;
  }

  return `ご質問ありがとうございます！プロンプト: **「${prompt}」** に対するオフライン Gemma の回答です。

Gemma 2 は Google が提供するオープンウェイトの最先端言語モデルです。ブラウザ内での推論により、低遅延かつ高セキュリティなAIタスク実行が可能です。

何か追加の質問や具体的な指示があればお気軽にお申し付けください！`;
}
