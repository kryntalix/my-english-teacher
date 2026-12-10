import React, { useState } from 'react';
import { View } from 'react-native';
import { Chip, Screen } from '../components/ui';
import { useStore } from '../lib/store';
import Progress from './Progress';
import Settings from './Settings';

const L = {
  uz: ['Natijalar', 'Sozlamalar'],
  ru: ['Результаты', 'Настройки'],
  en: ['Results', 'Settings'],
} as const;

export default function Profile({ initial = 0 }: { initial?: 0 | 1 }) {
  const { profile } = useStore();
  const [tab, setTab] = useState<0 | 1>(initial);
  const labels = L[profile.uiLang];
  return (
    <Screen>
      <View style={{ flexDirection: 'row', gap: 8, paddingTop: 12, paddingBottom: 4 }}>
        <Chip label={labels[0]} active={tab === 0} onPress={() => setTab(0)} />
        <Chip label={labels[1]} active={tab === 1} onPress={() => setTab(1)} />
      </View>
      <View style={{ flex: 1 }}>{tab === 0 ? <Progress embedded /> : <Settings embedded />}</View>
    </Screen>
  );
}
