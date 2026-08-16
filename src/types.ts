export type GemmaModelId =
  | 'gemma-2-2b-it-q4f16_1-MLC'
  | 'gemma-2-2b-it-q4f32_1-MLC'
  | 'gemma-2b-it-q4f16_1-MLC'
  | 'gemma-2-9b-it-q4f16_1-MLC'
  | 'SmolLM2-135M-Instruct-q4f16_1-MLC'
  | 'SmolLM2-360M-Instruct-q4f16_1-MLC'
  | 'Llama-3.2-1B-Instruct-q4f16_1-MLC'
  | 'demo-simulated-gemma';

export interface ModelOption {
  id: GemmaModelId;
  name: string;
  size: string;
  vram: string;
  family: 'Gemma' | 'SmolLM' | 'Llama' | 'Demo';
  recommended: boolean;
  description: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  tokensPerSec?: number;
  totalTokens?: number;
  generationTimeMs?: number;
}

export interface ChatSession {
  id: string;
  title: string;
  modelId: GemmaModelId;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  systemPrompt?: string;
  temperature?: number;
}

export interface WebGPUStatus {
  supported: boolean;
  adapterInfo?: string;
  error?: string;
  isOnline: boolean;
}

export interface ModelLoadProgress {
  progress: number; // 0 to 1
  text: string;
  timeElapsedSec?: number;
}

export interface LLMEngineStats {
  isLoaded: boolean;
  isLoading: boolean;
  currentModelId: GemmaModelId | null;
  loadProgress: ModelLoadProgress | null;
  error: string | null;
}
