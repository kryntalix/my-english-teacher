import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { HistoryItem, Profile, Provider, TtsSettings } from './types';

const DEFAULT_PROFILE: Profile = {
  name: '',
  uiLang: 'uz',
  level: 'B1',
  targetBand: 7,
  examDate: '',
  onboarded: false,
};

const DEFAULT_TTS: TtsSettings = {
  engine: 'nvidia',
  nvidiaKey: '',
  nvidiaVoice: 'Magpie-Multilingual.EN-US.Aria',
  rate: 0.95,
  accent: 'en-US',
};

interface Store {
  ready: boolean;
  profile: Profile;
  providers: Provider[];
  activeId: string | null;
  tts: TtsSettings;
  history: HistoryItem[];
  active: Provider | null;
  setProfile: (p: Partial<Profile>) => void;
  saveProvider: (p: Provider) => void;
  removeProvider: (id: string) => void;
  setActive: (id: string) => void;
  setTts: (t: Partial<TtsSettings>) => void;
  addHistory: (mode: string, band: number) => void;
  resetAll: () => Promise<void>;
}

const Ctx = createContext<Store | null>(null);

async function secureGet(key: string): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}
async function secureSet(key: string, val: string) {
  try {
    await SecureStore.setItemAsync(key, val);
  } catch {
    /* ignore */
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [profile, setProfileState] = useState<Profile>(DEFAULT_PROFILE);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [tts, setTtsState] = useState<TtsSettings>(DEFAULT_TTS);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const [pr, hi, pv, ac, tt] = await Promise.all([
          AsyncStorage.getItem('profile'),
          AsyncStorage.getItem('history'),
          secureGet('providers'),
          AsyncStorage.getItem('activeId'),
          secureGet('tts'),
        ]);
        if (pr) setProfileState({ ...DEFAULT_PROFILE, ...JSON.parse(pr) });
        if (hi) setHistory(JSON.parse(hi));
        if (pv) setProviders(JSON.parse(pv));
        if (ac) setActiveId(ac);
        if (tt) setTtsState({ ...DEFAULT_TTS, ...JSON.parse(tt) });
      } catch {
        /* first run or corrupted storage: start fresh */
      }
      setReady(true);
    })();
  }, []);

  const setProfile = useCallback((patch: Partial<Profile>) => {
    setProfileState((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem('profile', JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const persistProviders = (list: Provider[]) => secureSet('providers', JSON.stringify(list));

  const saveProvider = useCallback((p: Provider) => {
    setProviders((prev) => {
      const exists = prev.some((x) => x.id === p.id);
      const next = exists ? prev.map((x) => (x.id === p.id ? p : x)) : [...prev, p];
      persistProviders(next);
      return next;
    });
    setActiveId((cur) => {
      if (!cur) {
        AsyncStorage.setItem('activeId', p.id).catch(() => {});
        return p.id;
      }
      return cur;
    });
  }, []);

  const removeProvider = useCallback((id: string) => {
    setProviders((prev) => {
      const next = prev.filter((x) => x.id !== id);
      persistProviders(next);
      return next;
    });
    setActiveId((cur) => {
      if (cur === id) {
        AsyncStorage.removeItem('activeId').catch(() => {});
        return null;
      }
      return cur;
    });
  }, []);

  const setActive = useCallback((id: string) => {
    setActiveId(id);
    AsyncStorage.setItem('activeId', id).catch(() => {});
  }, []);

  const setTts = useCallback((patch: Partial<TtsSettings>) => {
    setTtsState((prev) => {
      const next = { ...prev, ...patch };
      secureSet('tts', JSON.stringify(next));
      return next;
    });
  }, []);

  const addHistory = useCallback((mode: string, band: number) => {
    setHistory((prev) => {
      const next = [...prev, { id: Date.now().toString(36), date: Date.now(), mode, band }].slice(-200);
      AsyncStorage.setItem('history', JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const resetAll = useCallback(async () => {
    await AsyncStorage.clear();
    await secureSet('providers', '[]');
    await secureSet('tts', JSON.stringify(DEFAULT_TTS));
    setProfileState(DEFAULT_PROFILE);
    setProviders([]);
    setActiveId(null);
    setTtsState(DEFAULT_TTS);
    setHistory([]);
  }, []);

  const active = useMemo(() => providers.find((p) => p.id === activeId) ?? providers[0] ?? null, [providers, activeId]);

  const value: Store = {
    ready,
    profile,
    providers,
    activeId,
    tts,
    history,
    active,
    setProfile,
    saveProvider,
    removeProvider,
    setActive,
    setTts,
    addHistory,
    resetAll,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('StoreProvider missing');
  return v;
}
