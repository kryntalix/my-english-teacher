import type { Provider } from './types';

/**
 * Provider presets. Every entry speaks the OpenAI chat-completions protocol,
 * so the user only has to paste a key (or edit base URL / model by hand).
 * Verified against each provider's docs (Dec 2026).
 */
export interface Preset {
  id: string;
  label: string;
  baseUrl: string;
  model: string;
  keyHint: string;
  getKeyUrl: string;
  note: string;
}

export const PRESETS: Preset[] = [
  {
    id: 'nvidia',
    label: 'NVIDIA (build.nvidia.com)',
    baseUrl: 'https://integrate.api.nvidia.com/v1',
    model: 'moonshotai/kimi-k3',
    keyHint: 'nvapi-...',
    getKeyUrl: 'https://build.nvidia.com',
    note: 'POST /v1/chat/completions, Bearer nvapi key. Any model id from build.nvidia.com works (meta/..., nvidia/..., moonshotai/...).',
  },
  {
    id: 'experiential',
    label: 'Experiential Labs',
    baseUrl: 'https://api.experientiallabs.ai/v1',
    model: 'gpt-6-luna',
    keyHint: 'xpl_...',
    getKeyUrl: 'https://platform.experientiallabs.ai',
    note: 'One gateway for GPT, Claude, Gemini, DeepSeek, Kimi, Qwen... Use the slug from GET /v1/models.',
  },
  {
    id: 'gemini',
    label: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    model: 'gemini-2.5-flash',
    keyHint: 'AIza...',
    getKeyUrl: 'https://aistudio.google.com/apikey',
    note: 'OpenAI-compatible endpoint of the Gemini API.',
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'google/gemini-2.5-flash',
    keyHint: 'sk-or-...',
    getKeyUrl: 'https://openrouter.ai/keys',
    note: 'Hundreds of models behind one key.',
  },
  {
    id: 'openai',
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    keyHint: 'sk-...',
    getKeyUrl: 'https://platform.openai.com/api-keys',
    note: 'Official OpenAI API.',
  },
  {
    id: 'custom',
    label: 'Custom (OpenAI-compatible)',
    baseUrl: 'https://',
    model: '',
    keyHint: 'API key',
    getKeyUrl: '',
    note: 'Any server that implements /chat/completions: Groq, Together, Ollama on your VPS, vLLM...',
  },
];

export const presetById = (id: string): Preset => PRESETS.find((p) => p.id === id) ?? PRESETS[PRESETS.length - 1];

export function newProvider(presetId: string): Provider {
  const p = presetById(presetId);
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    presetId: p.id,
    label: p.label,
    baseUrl: p.baseUrl,
    apiKey: '',
    model: p.model,
  };
}

/** NVIDIA speech (Riva / NIM) function endpoints, usable over plain HTTPS with the same nvapi key. */
export const NVIDIA_TTS = {
  baseUrl: 'https://877104f7-e885-42b9-8de8-f6e4c6303969.invocation.api.nvcf.nvidia.com',
  defaultVoice: 'Magpie-Multilingual.EN-US.Aria',
};

/** NVIDIA hosted Whisper Large-v3 NIM endpoint. */
export const NVIDIA_WHISPER = {
  baseUrl: 'https://b702f636-f60c-4a3d-a6f4-f3568c13bd7d.invocation.api.nvcf.nvidia.com',
  model: 'openai/whisper-large-v3',
};
