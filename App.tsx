import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, BackHandler, Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glass } from './src/components/ui';
import { t, TKey } from './src/lib/i18n';
import { StoreProvider, useStore } from './src/lib/store';
import { C } from './src/lib/theme';
import type { LevelId, ModeId } from './src/lib/types';
import Chat from './src/screens/Chat';
import Home, { Practice } from './src/screens/Home';
import Live from './src/screens/Live';
import Onboarding from './src/screens/Onboarding';
import Progress from './src/screens/Progress';
import Settings from './src/screens/Settings';

type Tab = 'home' | 'practice' | 'live' | 'progress' | 'settings';
const TABS: { id: Tab; icon: string; label: TKey }[] = [
  { id: 'home', icon: '🏠', label: 'home' },
  { id: 'practice', icon: '📚', label: 'practice' },
  { id: 'live', icon: '🎙', label: 'live' },
  { id: 'progress', icon: '📈', label: 'progress' },
  { id: 'settings', icon: '⚙️', label: 'settings' },
];

function TabBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  const { profile } = useStore();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ position: 'absolute', left: 14, right: 14, bottom: Math.max(insets.bottom, 10) }}>
      <Glass strong style={{ flexDirection: 'row', padding: 6, borderRadius: 30, backgroundColor: 'rgba(20,26,58,0.88)' }}>
        {TABS.map((x) => {
          const on = tab === x.id;
          return (
            <Pressable key={x.id} onPress={() => onChange(x.id)} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 24, backgroundColor: on ? 'rgba(124,156,255,0.3)' : 'transparent' }}>
              <Text style={{ fontSize: 19 }}>{x.icon}</Text>
              <Text style={{ color: on ? '#fff' : C.muted, fontSize: 10, fontWeight: '700', marginTop: 2 }}>{t(profile.uiLang, x.label)}</Text>
            </Pressable>
          );
        })}
      </Glass>
    </View>
  );
}

function Root() {
  const { ready, profile, setProfile } = useStore();
  const [tab, setTab] = useState<Tab>('home');
  const [mode, setMode] = useState<ModeId | null>(null);

  // Android back button closes the open exercise first
  React.useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (mode) {
        setMode(null);
        return true;
      }
      if (tab !== 'home') {
        setTab('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [mode, tab]);

  const onProfileLevel = useCallback(
    (lvl: LevelId, band: number) => {
      setProfile({ level: lvl });
      void band;
    },
    [setProfile],
  );

  if (!ready)
    return (
      <View style={{ flex: 1, backgroundColor: C.bg1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={C.acc} />
      </View>
    );

  if (!profile.onboarded) return <Onboarding onTakeTest={() => setMode('placement')} />;
  if (mode) return <Chat key={mode} modeId={mode} onBack={() => setMode(null)} onProfileLevel={onProfileLevel} />;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg1 }}>
      {tab === 'home' && <Home onOpen={setMode} onLive={() => setTab('live')} onSettings={() => setTab('settings')} />}
      {tab === 'practice' && <Practice onOpen={setMode} />}
      {tab === 'live' && <Live onNeedKey={() => setTab('settings')} />}
      {tab === 'progress' && <Progress />}
      {tab === 'settings' && <Settings />}
      <TabBar tab={tab} onChange={setTab} />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="light" />
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
