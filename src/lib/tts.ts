import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import * as Speech from 'expo-speech';
import { NVIDIA_TTS } from './providers';
import type { TtsSettings } from './types';

/** Removes markdown and symbols so the voice reads clean sentences. */
export function cleanForSpeech(t: string): string {
  return t
    .replace(/\[SCRIPT\]|\[\/SCRIPT\]/g, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_#`>~|]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Takes only the English lines (so Uzbek/Russian explanations are not read with an English voice). */
export function englishOnly(t: string): string {
  return t
    .split(/(?<=[.!?])\s+|\n+/)
    .filter((s) => {
      const letters = s.match(/\p{L}/gu)?.length ?? 0;
      if (!letters) return false;
      const latin = s.match(/[A-Za-z]/g)?.length ?? 0;
      const uzSpecific = /[ʻʼ‘’`]|o'|g'|sh|ch/i.test(s) && /\b(va|bu|uchun|bilan|siz|men|ham|yoki|qil)\b/i.test(s);
      return latin / letters > 0.85 && !uzSpecific;
    })
    .join(' ');
}

async function nvidiaSynth(text: string, key: string, voice: string): Promise<File> {
  const form = new FormData();
  form.append('text', text);
  form.append('language', 'en-US');
  form.append('voice', voice);
  form.append('encoding', 'LINEAR_PCM');
  form.append('sample_rate_hz', '22050');
  const res = await fetch(`${NVIDIA_TTS.baseUrl}/v1/audio/synthesize`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}` },
    body: form,
  });
  if (!res.ok) throw new Error(`NVIDIA TTS ${res.status}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  const file = new File(Paths.cache, `tts-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.wav`);
  file.create({ overwrite: true });
  file.write(bytes);
  return file;
}

function playFile(file: File, onStart: (stop: () => void) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const player = createAudioPlayer({ uri: file.uri });
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      try {
        player.remove();
      } catch {
        /* ignore */
      }
      try {
        file.delete();
      } catch {
        /* ignore */
      }
      resolve();
    };
    player.addListener('playbackStatusUpdate', (s) => {
      if (s.didJustFinish) done();
    });
    onStart(done);
    try {
      player.play();
    } catch (e) {
      reject(e);
    }
  });
}

/** Speaks sentences one after another; supports stop() for barge-in. */
export class SpeechQueue {
  private q: string[] = [];
  private busy = false;
  private halted = false;
  private waiters: (() => void)[] = [];
  private stopCurrent: (() => void) | null = null;
  onSpeakingChange?: (speaking: boolean) => void;
  onError?: (message: string) => void;

  constructor(private cfg: TtsSettings) {}

  push(raw: string) {
    if (this.halted) return;
    const text = cleanForSpeech(raw);
    if (!text) return;
    this.q.push(text);
    void this.pump();
  }

  private flushWaiters() {
    this.waiters.splice(0).forEach((w) => w());
  }

  private async pump() {
    if (this.busy) return;
    const next = this.q.shift();
    if (!next) {
      this.onSpeakingChange?.(false);
      this.flushWaiters();
      return;
    }
    this.busy = true;
    this.onSpeakingChange?.(true);
    try {
      if (this.cfg.engine === 'nvidia' && this.cfg.nvidiaKey) {
        try {
          const f = await nvidiaSynth(next, this.cfg.nvidiaKey, this.cfg.nvidiaVoice);
          if (this.halted) {
            f.delete();
          } else {
            await setAudioModeAsync({ playsInSilentMode: true });
            await playFile(f, (stop) => (this.stopCurrent = stop));
          }
        } catch (error: any) {
          this.onError?.(String(error?.message ?? error));
          await this.deviceSpeak(next);
        }
      } else {
        await this.deviceSpeak(next);
      }
    } finally {
      this.busy = false;
      this.stopCurrent = null;
      if (!this.halted) void this.pump();
      else this.flushWaiters();
    }
  }

  private deviceSpeak(text: string): Promise<void> {
    return new Promise((resolve) => {
      if (this.halted) return resolve();
      Speech.speak(text, {
        language: this.cfg.accent,
        rate: this.cfg.rate,
        onDone: () => resolve(),
        onStopped: () => resolve(),
        onError: () => resolve(),
      });
    });
  }

  /** Resolves when everything queued has been spoken. */
  idle(): Promise<void> {
    if (!this.busy && this.q.length === 0) return Promise.resolve();
    return new Promise((r) => this.waiters.push(r));
  }

  stop() {
    this.halted = true;
    this.q = [];
    try {
      Speech.stop();
    } catch {
      /* ignore */
    }
    this.stopCurrent?.();
    this.onSpeakingChange?.(false);
    this.flushWaiters();
  }
}

/** Splits streamed text into speakable sentences. */
export class SentenceSplitter {
  private buf = '';
  push(delta: string): string[] {
    this.buf += delta;
    const out: string[] = [];
    const re = /^([\s\S]*?[.!?…]+["')\]]*)(\s+|$)/;
    for (;;) {
      const m = this.buf.match(re);
      if (!m || m[2] === '') break; // wait until we see whitespace after the punctuation
      out.push(m[1]);
      this.buf = this.buf.slice(m[0].length);
    }
    // Very long run without punctuation: flush at a comma/space to keep latency low
    if (this.buf.length > 220) {
      const cut = this.buf.lastIndexOf(',', 200);
      const at = cut > 40 ? cut + 1 : 200;
      out.push(this.buf.slice(0, at));
      this.buf = this.buf.slice(at);
    }
    return out;
  }
  rest(): string {
    const r = this.buf;
    this.buf = '';
    return r;
  }
}

export function speakOnce(text: string, cfg: TtsSettings): SpeechQueue {
  const q = new SpeechQueue(cfg);
  q.push(text);
  return q;
}
