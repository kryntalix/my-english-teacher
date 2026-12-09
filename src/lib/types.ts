export type Lang = 'uz' | 'ru' | 'en';
export type LevelId = 'A2' | 'B1' | 'B2' | 'C1';

export interface Profile {
  name: string;
  uiLang: Lang; // language the teacher explains in
  level: LevelId;
  targetBand: number;
  examDate: string; // free text, e.g. "2027-02-14" or ""
  onboarded: boolean;
}

export interface Provider {
  id: string;
  presetId: string;
  label: string;
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface TtsSettings {
  engine: 'device' | 'nvidia';
  nvidiaKey: string;
  nvidiaVoice: string;
  rate: number;
  accent: 'en-US' | 'en-GB';
}

export interface HistoryItem {
  id: string;
  date: number;
  mode: string;
  band: number;
}

export interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export type ModeId =
  | 'placement'
  | 'speaking1'
  | 'speaking2'
  | 'speaking3'
  | 'mock_speaking'
  | 'writing1'
  | 'writing2'
  | 'reading'
  | 'listening'
  | 'vocab'
  | 'grammar'
  | 'pronunciation'
  | 'plan'
  | 'free';

export interface ModeDef {
  id: ModeId;
  icon: string;
  title: Record<Lang, string>;
  desc: Record<Lang, string>;
  skill: 'speaking' | 'writing' | 'reading' | 'listening' | 'language' | 'plan';
  scored: boolean;
}
