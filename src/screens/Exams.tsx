import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Glass, H1, H2, Muted, Screen } from '../components/ui';
import { LEVELS, MODES, modeById } from '../lib/prompts';
import { useStore } from '../lib/store';
import { BRAND, C } from '../lib/theme';
import type { ModeId } from '../lib/types';

function daysLeft(d: string): number | null {
  const ts = Date.parse(d);
  if (!d || Number.isNaN(ts)) return null;
  const n = Math.ceil((ts - Date.now()) / 86400000);
  return n >= 0 ? n : null;
}

const COPY = {
  uz: { hello: 'IELTS IMTIHONLARI', goal: 'Maqsadli band', level: 'Daraja', examIn: 'Imtihongacha', days: 'kun', test: 'Daraja testini topshirish', skills: 'Asosiy ko‘nikmalar', mock: 'Mock imtihonlar', more: 'Til bazasi va reja', noKey: 'AI ulanmagan', noKeySub: 'Profil → Sozlamalar bo‘limida AI kalitini ulang.', Speaking: 'Speaking', Writing: 'Writing', Reading: 'Reading', Listening: 'Listening', hi: 'Salom' },
  ru: { hello: 'ЭКЗАМЕНЫ IELTS', goal: 'Целевой band', level: 'Уровень', examIn: 'До экзамена', days: 'дн.', test: 'Пройти тест уровня', skills: 'Основные навыки', mock: 'Пробные экзамены', more: 'Языковая база и план', noKey: 'ИИ не подключен', noKeySub: 'Добавьте ключ в Профиль → Настройки.', Speaking: 'Speaking', Writing: 'Writing', Reading: 'Reading', Listening: 'Listening', hi: 'Привет' },
  en: { hello: 'IELTS EXAMS', goal: 'Target band', level: 'Level', examIn: 'Exam in', days: 'days', test: 'Take the level test', skills: 'Core skills', mock: 'Mock exams', more: 'Language base & plan', noKey: 'No AI connected', noKeySub: 'Add a key in Profile → Settings.', Speaking: 'Speaking', Writing: 'Writing', Reading: 'Reading', Listening: 'Listening', hi: 'Hi' },
} as const;

const SKILLS: { id: 'Speaking' | 'Writing' | 'Reading' | 'Listening'; icon: string; mode: ModeId }[] = [
  { id: 'Speaking', icon: '🎙', mode: 'speaking1' },
  { id: 'Writing', icon: '✍️', mode: 'writing2' },
  { id: 'Reading', icon: '📖', mode: 'reading' },
  { id: 'Listening', icon: '🎧', mode: 'listening' },
];
const MOCKS: ModeId[] = ['mock_speaking', 'speaking2', 'speaking3', 'writing1'];

export function ModeCard({ id, onOpen }: { id: ModeId; onOpen: (id: ModeId) => void }) {
  const { profile } = useStore();
  const m = modeById(id);
  return (
    <Glass onPress={() => onOpen(id)} style={{ padding: 14, borderRadius: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 44, height: 44, borderRadius: 15, backgroundColor: C.glassStrong, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 21 }}>{m.icon}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: C.text, fontWeight: '800', fontSize: 14 }}>{m.title[profile.uiLang]}</Text>
          <Muted>{m.desc[profile.uiLang]}</Muted>
        </View>
        <Text style={{ color: C.muted, fontSize: 22 }}>›</Text>
      </View>
    </Glass>
  );
}

export default function Exams({ onOpen, onProfile }: { onOpen: (id: ModeId) => void; onProfile: () => void }) {
  const { profile, active } = useStore();
  const copy = COPY[profile.uiLang];
  const lvl = LEVELS.find((l) => l.id === profile.level)!;
  const left = daysLeft(profile.examDate);
  const rest = MODES.filter((m) => m.skill === 'language' || m.skill === 'plan').map((m) => m.id);
  const mocks = MOCKS.filter((id) => MODES.some((m) => m.id === id));

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 14, paddingBottom: 132 }}>
        <Text style={{ color: C.acc, fontSize: 10, fontWeight: '900', letterSpacing: 2 }}>{copy.hello}</Text>
        <H1>{copy.hi}{profile.name ? `, ${profile.name}` : ''} 👋</H1>

        <LinearGradient colors={['#FF6D29', '#C9501A', '#453027']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 28, padding: 20, marginTop: 16, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', width: 210, height: 210, borderRadius: 105, backgroundColor: 'rgba(255,255,255,0.1)', right: -60, top: -80 }} />
          <View style={{ position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(22,19,22,0.25)', left: -30, bottom: -50 }} />
          <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 11, fontWeight: '800', letterSpacing: 1.3 }}>{copy.goal.toUpperCase()}</Text>
          <Text style={{ color: '#fff', fontSize: 52, lineHeight: 60, fontWeight: '900' }}>{profile.targetBand.toFixed(1)}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            <View>
              <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11 }}>{copy.level}</Text>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800', marginTop: 2 }}>{lvl.cefr} · {lvl.band}</Text>
            </View>
            {left !== null ? (
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11 }}>{copy.examIn}</Text>
                <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800', marginTop: 2 }}>{left} {copy.days}</Text>
              </View>
            ) : null}
          </View>
          <Pressable onPress={() => onOpen('placement')} style={{ marginTop: 18, backgroundColor: '#fff', borderRadius: 16, paddingVertical: 13, alignItems: 'center' }}>
            <Text style={{ color: '#453027', fontWeight: '900', fontSize: 13 }}>{copy.test}  →</Text>
          </Pressable>
        </LinearGradient>

        {!active ? (
          <Glass style={{ marginTop: 14, borderColor: C.warn, padding: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={{ fontSize: 22 }}>🔑</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ color: C.text, fontWeight: '800' }}>{copy.noKey}</Text>
                <Muted>{copy.noKeySub}</Muted>
              </View>
              <Pressable onPress={onProfile}><Text style={{ color: C.acc, fontWeight: '800' }}>→</Text></Pressable>
            </View>
          </Glass>
        ) : null}

        <View style={{ marginTop: 24, marginBottom: 12 }}><H2>{copy.skills}</H2></View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {SKILLS.map((s) => (
            <Pressable key={s.id} onPress={() => onOpen(s.mode)} style={{ width: '48%', borderRadius: 22, borderWidth: 1, borderColor: C.border, backgroundColor: C.glass, padding: 16 }}>
              <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(255,109,41,0.18)', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 21 }}>{s.icon}</Text>
              </View>
              <Text style={{ color: C.text, fontSize: 15, fontWeight: '900', marginTop: 12 }}>{copy[s.id]}</Text>
              <Text style={{ color: C.muted, fontSize: 11, marginTop: 2 }}>{modeById(s.mode).title[profile.uiLang]}</Text>
            </Pressable>
          ))}
        </View>

        {mocks.length ? (
          <>
            <View style={{ marginTop: 26, marginBottom: 11 }}><H2>{copy.mock}</H2></View>
            <View style={{ gap: 10 }}>{mocks.map((id) => <ModeCard key={id} id={id} onOpen={onOpen} />)}</View>
          </>
        ) : null}

        {rest.length ? (
          <>
            <View style={{ marginTop: 26, marginBottom: 11 }}><H2>{copy.more}</H2></View>
            <View style={{ gap: 10 }}>{rest.map((id) => <ModeCard key={id} id={id} onOpen={onOpen} />)}</View>
          </>
        ) : null}
        <Text style={{ color: C.muted, fontSize: 11, textAlign: 'center', marginTop: 24 }}>{BRAND.teacher} · {BRAND.app}</Text>
      </ScrollView>
    </Screen>
  );
}
