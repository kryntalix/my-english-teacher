import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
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
    <View style={{ position: 'absolute', left: 13, right: 13, bottom: Math.max(insets.bottom, 9) }}>
      <Glass strong style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5, paddingVertical: 7, borderRadius: 28, backgroundColor: 'rgba(12,17,43,0.96)', borderColor: 'rgba(174,190,255,0.2)' }}>
        {TABS.map((x) => {
          const on = tab === x.id;
          if (x.id === 'live') {
            return (
              <Pressable key={x.id} onPress={() => onChange(x.id)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: -17 }}>
                <LinearGradient colors={on ? ['#55D9C0', '#3A9BC6'] : ['#7C9CFF', '#B388FF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 54, height: 54, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#101632', shadowColor: '#7C9CFF', shadowOpacity: 0.35, shadowRadius: 12, elevation: 8 }}>
                  <Text style={{ fontSize: 23 }}>🎙</Text>
                </LinearGradient>
                <Text style={{ color: on ? '#fff' : C.muted, fontSize: 9, fontWeight: '800', marginTop: 3 }}>{t(profile.uiLang, x.label)}</Text>
              </Pressable>
            );
          }
          return (
            <Pressable key={x.id} onPress={() => onChange(x.id)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 7, borderRadius: 20, backgroundColor: on ? 'rgba(124,156,255,0.16)' : 'transparent' }}>
              <Text style={{ fontSize: 17, opacity: on ? 1 : 0.78 }}>{x.icon}</Text>
              <Text style={{ color: on ? '#fff' : C.muted, fontSize: 9, fontWeight: on ? '900' : '600', marginTop: 3 }}>{t(profile.uiLang, x.label)}</Text>
              {on ? <View style={{ width: 12, height: 2, borderRadius: 2, backgroundColor: C.acc, marginTop: 3 }} /> : <View style={{ height: 5 }} />}
            </Pressable>
          );
        })}
      </Glass>
    </View>
  );
}

