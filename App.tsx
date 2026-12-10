import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glass } from './src/components/ui';
import VoiceOrb from './src/components/VoiceOrb';
import { t, TKey } from './src/lib/i18n';
import { StoreProvider, useStore } from './src/lib/store';
import { C } from './src/lib/theme';
import type { LevelId, ModeId } from './src/lib/types';
import Cards from './src/screens/Cards';
import Chat from './src/screens/Chat';
import Exams from './src/screens/Exams';
import Live from './src/screens/Live';
import Onboarding from './src/screens/Onboarding';
import Profile from './src/screens/Profile';

type Tab = 'exams' | 'cards' | 'live' | 'profile';
const TABS: { id: Tab; icon: string; label: TKey }[] = [
  { id: 'exams', icon: '🎓', label: 'tabExams' },
  { id: 'cards', icon: '🧠', label: 'tabCards' },
  { id: 'live', icon: '', label: 'tabLive' },
  { id: 'profile', icon: '👤', label: 'tabProfile' },
];

function TabBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  const { profile } = useStore();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ position: 'absolute', left: 14, right: 14, bottom: Math.max(insets.bottom, 10) }}>
      <Glass strong style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, paddingVertical: 8, borderRadius: 30, backgroundColor: 'rgba(22,19,22,0.94)', borderColor: 'rgba(255,255,255,0.14)' }}>
        {TABS.map((x) => {
          const on = tab === x.id;
          const label = t(profile.uiLang, x.label);
          if (x.id === 'live') {
            return (
              <Pressable key={x.id} onPress={() => onChange(x.id)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: -30 }}>
                <VoiceOrb size={60} state="idle" />
                <Text style={{ color: on ? '#fff' : C.muted, fontSize: 10, fontWeight: '900', marginTop: 4 }}>{label}</Text>
              </Pressable>
            );
          }
          return (
            <Pressable key={x.id} onPress={() => onChange(x.id)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 7, borderRadius: 22, backgroundColor: on ? 'rgba(255,109,41,0.16)' : 'transparent' }}>
              <Text style={{ fontSize: 19, opacity: on ? 1 : 0.7 }}>{x.icon}</Text>
              <Text style={{ color: on ? '#fff' : C.muted, fontSize: 10, fontWeight: on ? '900' : '600', marginTop: 3 }}>{label}</Text>
              {on ? <View style={{ width: 14, height: 2, borderRadius: 2, backgroundColor: C.acc, marginTop: 3 }} /> : <View style={{ height: 5 }} />}
            </Pressable>
          );
        })}
      </Glass>
    </View>
  );
}

function Shell() {
  const { ready, profile, setProfile } = useStore();
  const [tab, setTab] = useState<Tab>('exams');
  const [mode, setMode] = useState<ModeId | null>(null);
  const [profileKey, setProfileKey] = useState(0);
  const [profileTab, setProfileTab] = useState<0 | 1>(0);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (mode) { setMode(null); return true; }
      if (tab !== 'exams') { setTab('exams'); return true; }
      return false;
    });
    return () => sub.remove();
  }, [mode, tab]);

  const openSettings = useCallback(() => {
    setProfileTab(1);
    setProfileKey((k) => k + 1);
    setTab('profile');
  }, []);
  const onProfileLevel = useCallback((lvl: LevelId) => setProfile({ level: lvl }), [setProfile]);

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={C.acc} />
      </View>
    );
  }
  if (!profile.onboarded) return <Onboarding onTakeTest={() => setMode('placement')} />;
  if (mode) return <Chat modeId={mode} onBack={() => setMode(null)} onProfileLevel={onProfileLevel} />;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg1 }}>
      {tab === 'exams' ? <Exams onOpen={setMode} onProfile={openSettings} /> : null}
      {tab === 'cards' ? <Cards /> : null}
      {tab === 'live' ? <Live onNeedKey={openSettings} /> : null}
      {tab === 'profile' ? <Profile key={profileKey} initial={profileTab} /> : null}
      <TabBar tab={tab} onChange={(x) => { if (x === 'profile') setProfileTab(0); setTab(x); }} />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="light" />
        <Shell />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
