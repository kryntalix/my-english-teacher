import AsyncStorage from '@react-native-async-storage/async-storage';
import { chatStream, stripThink } from './llm';
import type { Provider } from './types';
import RAW from '../data/words.json';

export interface Word {
  i: number; // 0-based rank in the deck
  w: string;
  pos: string;
  academic: boolean;
}

export interface CardContent {
  uz: string; // Uzbek translation(s)
  emoji: string; // 1-3 emoji picturing the mnemonic
  mnemonic: string; // Uzbek sound-alike + vivid mini-story
  ex_en: string;
  ex_uz: string;
}

export interface Progress {
  box: number; // 0..6
  due: number; // ms timestamp
  seen: number;
}

export const PACK_SIZE = 500;
export const NEW_PER_SESSION = 10;
const MIN = 60_000;
const DAY = 86_400_000;
const INTERVALS = [10 * MIN, DAY, 3 * DAY, 7 * DAY, 16 * DAY, 35 * DAY, 90 * DAY];

export const WORDS: Word[] = (RAW as string[]).map((s, i) => {
  const [w, pos, a] = s.split('|');
  return { i, w, pos: pos || '', academic: a === 'a' };
});
export const PACKS = Math.ceil(WORDS.length / PACK_SIZE);

export const POS_LABEL: Record<string, string> = { n: 'ot', v: 'fe’l', adj: 'sifat', adv: 'ravish' };

// ---------- progress storage ----------
const PKEY = 'cards:progress:v1';
let progressCache: Record<string, Progress> | null = null;

export async function loadProgress(): Promise<Record<string, Progress>> {
  if (progressCache) return progressCache;
  try {
    const raw = await AsyncStorage.getItem(PKEY);
    progressCache = raw ? JSON.parse(raw) : {};
  } catch {
    progressCache = {};
  }
  return progressCache!;
}

export async function rate(word: string, rating: 0 | 1 | 2 | 3): Promise<Progress> {
  const all = await loadProgress();
  const cur = all[word] ?? { box: 0, due: 0, seen: 0 };
  let box = cur.box;
  let wait: number;
  if (rating === 0) { box = 0; wait = MIN; }
  else if (rating === 1) { wait = Math.max(MIN * 10, INTERVALS[box] / 2); }
  else if (rating === 2) { box = Math.min(6, box + 1); wait = INTERVALS[box]; }
  else { box = Math.min(6, box + 2); wait = INTERVALS[box]; }
  const next = { box, due: Date.now() + wait, seen: cur.seen + 1 };
  all[word] = next;
  AsyncStorage.setItem(PKEY, JSON.stringify(all)).catch(() => {});
  return next;
}

export interface Stats { total: number; started: number; learned: number; due: number }
export function stats(all: Record<string, Progress>): Stats {
  const now = Date.now();
  let started = 0, learned = 0, due = 0;
  for (const w of WORDS) {
    const p = all[w.w];
    if (!p) continue;
    started++;
    if (p.box >= 2) learned++;
    if (p.due <= now) due++;
  }
  return { total: WORDS.length, started, learned, due };
}

/** Build a study queue for one pack: due reviews first, then new words. */
export function buildQueue(pack: number, all: Record<string, Progress>): Word[] {
  const now = Date.now();
  const inPack = WORDS.slice(pack * PACK_SIZE, (pack + 1) * PACK_SIZE);
  const reviews = inPack.filter((w) => all[w.w] && all[w.w].due <= now).sort((a, b) => all[a.w].due - all[b.w].due);
  const fresh = inPack.filter((w) => !all[w.w]).slice(0, NEW_PER_SESSION);
  return [...reviews.slice(0, 30), ...fresh];
}

export function packStats(pack: number, all: Record<string, Progress>) {
  const inPack = WORDS.slice(pack * PACK_SIZE, (pack + 1) * PACK_SIZE);
  const started = inPack.filter((w) => all[w.w]).length;
  return { size: inPack.length, started };
}

// ---------- AI card content ----------
const CKEY = (w: string) => `card:${w}`;

export async function getCachedCard(word: string): Promise<CardContent | null> {
  try {
    const raw = await AsyncStorage.getItem(CKEY(word));
    return raw ? (JSON.parse(raw) as CardContent) : null;
  } catch {
    return null;
  }
}

export function extractJson(text: string): any | null {
  const t = stripThink(text).replace(/```json|```/gi, '');
  const a = t.indexOf('{');
  const b = t.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try {
    return JSON.parse(t.slice(a, b + 1));
  } catch {
    // trailing commas / smart quotes
    try {
      return JSON.parse(t.slice(a, b + 1).replace(/,\s*([}\]])/g, '$1'));
    } catch {
      return null;
    }
  }
}

const SYSTEM = `You create vivid mnemonic flashcards for Uzbek-speaking IELTS learners.
Reply with ONE JSON object only, no markdown, no extra text. Keys:
"uz": 1-3 short Uzbek translations (Latin script) separated by commas.
"emoji": 1-3 emoji that picture the memory story.
"mnemonic": 2-3 sentences in simple natural Uzbek (Latin). First find an Uzbek/Russian-sounding syllable chain that resembles how the English word SOUNDS, then tell a short, funny, concrete scene that links that sound to the meaning, so the learner SEES the story in their head. Put the English word in «guillemets» once.
"ex_en": one natural IELTS-style example sentence (max 14 words).
"ex_uz": its Uzbek translation.

Example for "abandon (verb)":
{"uz":"tashlab ketmoq, voz kechmoq","emoji":"🚲🌧️😢","mnemonic":"«Abandon» «aba, dang'on» deb eshitiladi. Bolakay «aba, dang'on!» deb yig'lab, eski velosipedini yomg'ir ostida tashlab ketdi. Yolg'iz qolgan velosipedni ko'z oldingizga keltiring.","ex_en":"They had to abandon the car in the snow.","ex_uz":"Ular mashinani qorda tashlab ketishga majbur bo'lishdi."}

Example for "improve (verb)":
{"uz":"yaxshilamoq, takomillashtirmoq","emoji":"👨‍🍳🍲⭐","mnemonic":"«Improve» «im-pruv» — «imi, pro, uv!» Oshpaz har kuni osh dimlab, «yana bir oz tuz!» deb mazasini yaxshilab bordi. Oxiri uning oshi besh yulduzli bo'ldi.","ex_en":"I want to improve my speaking.","ex_uz":"Men gapirish ko'nikmamni yaxshilamoqchiman."}`;

function clean(o: any): CardContent | null {
  if (!o || typeof o.uz !== 'string' || typeof o.mnemonic !== 'string') return null;
  return {
    uz: o.uz.trim(),
    emoji: typeof o.emoji === 'string' ? o.emoji.trim() : '✨',
    mnemonic: o.mnemonic.trim(),
    ex_en: typeof o.ex_en === 'string' ? o.ex_en.trim() : '',
    ex_uz: typeof o.ex_uz === 'string' ? o.ex_uz.trim() : '',
  };
}

export async function generateCard(p: Provider, w: Word, signal?: AbortSignal): Promise<CardContent> {
  const posName = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb' }[w.pos] || w.pos;
  const msgs = [
    { role: 'system' as const, content: SYSTEM },
    { role: 'user' as const, content: `Word: ${w.w} (${posName})` },
  ];
  for (let attempt = 0; attempt < 2; attempt++) {
    const text = await chatStream(p, msgs, () => {}, { signal, temperature: 0.85, maxTokens: 500 });
    const card = clean(extractJson(text));
    if (card) {
      AsyncStorage.setItem(CKEY(w.w), JSON.stringify(card)).catch(() => {});
      return card;
    }
  }
  throw new Error('AI javobi tushunarsiz bo‘ldi. Qayta urinib ko‘ring.');
}
