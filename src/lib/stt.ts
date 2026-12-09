import { NVIDIA_WHISPER } from './providers';

export type WhisperLanguage = 'multi' | 'en' | 'ru';

/**
 * NVIDIA hosted Whisper Large-v3 transcription.
 * Expo Audio records a short M4A clip; NIM accepts the uploaded audio file.
 */
export async function transcribeWithWhisper(
  uri: string,
  apiKey: string,
  language: WhisperLanguage = 'multi',
  signal?: AbortSignal,
): Promise<string> {
  if (!apiKey) throw new Error('NVIDIA API key is missing. Add it in Settings → AI Configuration.');
  const form = new FormData();
  form.append('language', language);
  form.append('file', {
    uri,
    name: 'live-turn.wav',
    type: 'audio/wav',
  } as any);

  const response = await fetch(`${NVIDIA_WHISPER.baseUrl}/v1/audio/transcriptions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
    signal,
  });

  if (!response.ok) {
    const body = await response.text();
    let message = body.slice(0, 240);
    try {
      const parsed = JSON.parse(body);
      message = parsed?.detail ?? parsed?.error?.message ?? parsed?.message ?? message;
    } catch {
      // Keep the response body as the diagnostic.
    }
    throw new Error(`Whisper STT ${response.status}: ${message}`);
  }

  const payload = await response.json();
  const text = typeof payload?.text === 'string'
    ? payload.text
    : typeof payload?.transcript === 'string'
      ? payload.transcript
      : '';
  if (!text.trim()) throw new Error('Whisper returned an empty transcript. Please speak again.');
  return text.trim();
}
