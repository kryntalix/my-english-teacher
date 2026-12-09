import { fetch as xfetch } from 'expo/fetch';
import type { Provider } from './types';

export type Msg = { role: 'system' | 'user' | 'assistant'; content: string };

const join = (base: string, path: string) => base.replace(/\/+$/, '') + path;

function extraBody(p: Provider): Record<string, unknown> {
  // Kimi on NVIDIA defaults to max reasoning (slow). A teacher needs fast answers.
  if (/kimi/i.test(p.model)) return { reasoning_effort: 'low' };
  return {};
}

export function stripThink(t: string): string {
  return t.replace(/<think>[\s\S]*?<\/think>/g, '').replace(/<think>[\s\S]*$/g, '');
}

/**
 * Streaming chat completion (OpenAI SSE format). Calls onDelta with every new text chunk
 * and resolves with the full text.
 */
export async function chatStream(
  p: Provider,
  messages: Msg[],
  onDelta: (chunk: string, full: string) => void,
  opts: { signal?: AbortSignal; temperature?: number; maxTokens?: number } = {},
): Promise<string> {
  if (!p.apiKey) throw new Error('API key is empty');
  if (!p.model) throw new Error('Model name is empty');

  const res = await xfetch(join(p.baseUrl, '/chat/completions'), {
    method: 'POST',
    signal: opts.signal,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
      Authorization: `Bearer ${p.apiKey}`,
    },
    body: JSON.stringify({
      model: p.model,
      messages,
      stream: true,
      temperature: opts.temperature ?? 0.7,
      max_tokens: opts.maxTokens ?? 1800,
      ...extraBody(p),
    }),
  });

  if (!res.ok) {
    const txt = await res.text();
    let msg = txt.slice(0, 300);
    try {
      const j = JSON.parse(txt);
      msg = j?.error?.message ?? j?.message ?? j?.detail ?? msg;
    } catch {
      /* keep raw text */
    }
    throw new Error(`${res.status}: ${msg}`);
  }

  let full = '';
  const emit = (delta: string) => {
    if (!delta) return;
    full += delta;
    onDelta(delta, stripThink(full));
  };

  const body = res.body;
  if (!body) {
    // Non-streaming fallback
    const j = await res.json();
    emit(j?.choices?.[0]?.message?.content ?? '');
    return stripThink(full).trim();
  }

  const reader = body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let idx: number;
    while ((idx = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (data === '[DONE]') continue;
      try {
        const j = JSON.parse(data);
        const d = j?.choices?.[0]?.delta?.content;
        if (typeof d === 'string') emit(d);
      } catch {
        /* partial JSON, ignore */
      }
    }
  }
  return stripThink(full).trim();
}

/** Lists model ids via GET /models (OpenAI-compatible providers). */
export async function listModels(p: Provider): Promise<string[]> {
  const res = await xfetch(join(p.baseUrl, '/models'), {
    headers: { Authorization: `Bearer ${p.apiKey}` },
  });
  if (!res.ok) throw new Error(`${res.status}: ${(await res.text()).slice(0, 200)}`);
  const j = await res.json();
  const arr: any[] = j?.data ?? j?.models ?? [];
  return arr
    .map((m) => String(m.id ?? m.name ?? '').replace(/^models\//, ''))
    .filter(Boolean)
    .sort();
}

/** One-shot connectivity test. */
export async function testProvider(p: Provider): Promise<string> {
  const out = await chatStream(
    { ...p },
    [{ role: 'user', content: 'Reply with the single word: ok' }],
    () => {},
    { maxTokens: 20, temperature: 0 },
  );
  return out;
}
