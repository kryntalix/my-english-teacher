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

/**
 * Speech-to-text through the Gemini API (REST, audio sent inline as base64).
 * NVIDIA's hosted Whisper only speaks gRPC, so this is the reliable path from a phone.
 */
export async function transcribeWithGemini(uri: string, apiKey: string, signal?: AbortSignal): Promise<string> {
  if (!apiKey) throw new Error('Gemini API key is missing.');
  const { File } = await import('expo-file-system');
  const data = await new File(uri).base64();
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    signal,
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: 'Transcribe this speech exactly as spoken. The speaker is an English learner (may mix Uzbek or Russian words). Output ONLY the transcript text, nothing else. If there is no speech, output nothing.' },
          { inline_data: { mime_type: 'audio/wav', data } },
        ],
      }],
      generationConfig: { temperature: 0 },
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Gemini STT ${res.status}: ${body.slice(0, 200)}`);
  }
  const json = await res.json();
  const text = (json?.candidates?.[0]?.content?.parts ?? []).map((p: any) => p?.text ?? '').join('').trim();
  if (!text) throw new Error('Nutq aniqlanmadi. Qayta gapiring.');
  return text;
}
