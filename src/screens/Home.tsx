import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Glass, H1, H2, Muted, Screen } from '../components/ui';
import { t } from '../lib/i18n';
import { LEVELS, MODES, modeById } from '../lib/prompts';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import type { ModeId } from '../lib/types';

function daysLeft(d: string): number | null {
  const ts = Date.parse(d);
  if (!d || Number.isNaN(ts)) return null;
  const n = Math.ceil((ts - Date.now()) / 86400000);
  return n >= 0 ? n : null;
}

const COPY = {
  uz: {
    greeting: 'BUGUNGI MAQSADINGIZ',
    subtitle: 'Har kuni kichik qadam — katta natija.',
    goal: 'Maqsadli IELTS band',
    current: 'Joriy daraja',
    weekly: 'Haftalik maqsad',
    minutes: 'daqiqa',
    start: 'Mashqni boshlash',
    live: 'AI bilan jonli suhbat',
    liveSub: 'Speaking imtihonini mashq qiling va darhol feedback oling.',
    skills: 'IELTS ko‘nikmalari',
    seeAll: 'Barchasi',
    continue: 'Siz uchun tavsiya',
    continueSub: 'Darajangiz va maqsadingizga mos mashqlar',
    speaking: 'Speaking',
    writing: 'Writing',
    reading: 'Reading',
    listening: 'Listening',
    speakingSub: 'Ravonlik va talaffuz',
    writingSub: 'Task 1 va Task 2',
    readingSub: 'Matn va savollar',
    listeningSub: 'Audio va tushunish',
    sessions: 'mashg‘ulot',
    examIn: 'Imtihongacha',
    days: 'kun',
    noExam: 'Imtihon sanasi belgilanmagan',
    noKey: 'AI provayder ulanmagan',
    noKeySub: 'NVIDIA yoki boshqa AI API kalitini Settings bo‘limida ulang.',
    setup: 'Ulash',
  },
  en: {
    greeting: 'YOUR DAILY FOCUS',
    subtitle: 'Small steps every day. Real progress over time.',
    goal: 'Target IELTS band',
    current: 'Current level',
    weekly: 'Weekly goal',
    minutes: 'min',
    start: 'Start practice',
    live: 'Live AI conversation',
    liveSub: 'Practice IELTS Speaking and get instant feedback.',
    skills: 'IELTS skills',
    seeAll: 'View all',
    continue: 'Recommended for you',
    continueSub: 'Practice selected for your level and target',
    speaking: 'Speaking',
    writing: 'Writing',
    reading: 'Reading',
    listening: 'Listening',
    speakingSub: 'Fluency and pronunciation',
    writingSub: 'Task 1 and Task 2',
    readingSub: 'Passages and questions',
    listeningSub: 'Audio comprehension',
    sessions: 'sessions',
    examIn: 'Exam in',
    days: 'days',
    noExam: 'No exam date set',
    noKey: 'No AI provider connected',
    noKeySub: 'Connect your NVIDIA or another AI API key in Settings.',
    setup: 'Set up',
  },
  ru: {
    greeting: 'ВАША ЦЕЛЬ НА СЕГОДНЯ',
    subtitle: 'Небольшие шаги каждый день — большой результат.',
    goal: 'Целевой IELTS band',
    current: 'Текущий уровень',
    weekly: 'Цель на неделю',
    minutes: 'мин',
    start: 'Начать практику',
    live: 'Живой разговор с ИИ',
    liveSub: 'Практикуйте IELTS Speaking и сразу получайте обратную связь.',
    skills: 'Навыки IELTS',
    seeAll: 'Все',
    continue: 'Рекомендуем вам',
    continueSub: 'Задания под ваш уровень и цель',
    speaking: 'Speaking',
    writing: 'Writing',
    reading: 'Reading',
    listening: 'Listening',
    speakingSub: 'Беглость и произношение',
    writingSub: 'Task 1 и Task 2',
    readingSub: 'Тексты и вопросы',
    listeningSub: 'Аудирование',
    sessions: 'занятий',
    examIn: 'До экзамена',
    days: 'дней',
    noExam: 'Дата экзамена не указана',
    noKey: 'ИИ-провайдер не подключен',
    noKeySub: 'Добавьте NVIDIA или другой API-ключ в настройках.',
    setup: 'Настроить',
  },
} as const;

const SKILLS: { id: 'speaking' | 'writing' | 'reading' | 'listening'; desc: 'speakingSub' | 'writingSub' | 'readingSub' | 'listeningSub'; icon: string; color: string; mode: ModeId }[] = [
  { id: 'speaking', desc: 'speakingSub', icon: '🎙', color: '#8B9CFF', mode: 'speaking1' },
  { id: 'writing', desc: 'writingSub', icon: '✍️', color: '#C19BFF', mode: 'writing2' },
  { id: 'reading', desc: 'readingSub', icon: '📖', color: '#63DDB5', mode: 'reading' },
  { id: 'listening', desc: 'listeningSub', icon: '🎧', color: '#FFBD75', mode: 'listening' },
];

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

export default function Home({ onOpen, onLive, onSettings }: { onOpen: (id: ModeId) => void; onLive: () => void; onSettings: () => void }) {
  const { profile, active, history } = useStore();
  const lang = profile.uiLang;
  const copy = COPY[lang];
  const lvl = LEVELS.find((l) => l.id === profile.level)!;
  const left = daysLeft(profile.examDate);
  const avg = history.length ? history.reduce((a, h) => a + h.band, 0) / history.length : null;
  const featured: ModeId[] = profile.level === 'A2' ? ['vocab', 'grammar', 'speaking1'] : profile.level === 'B1' ? ['speaking1', 'writing2', 'vocab'] : ['mock_speaking', 'writing2', 'reading'];

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 12, paddingBottom: 132 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.acc, fontSize: 10, fontWeight: '900', letterSpacing: 2 }}>{copy.greeting}</Text>
            <H1>{profile.name ? `Hi, ${profile.name}` : 'My Ai Teacher'} 👋</H1>
            <Muted style={{ marginTop: 3 }}>{copy.subtitle}</Muted>
          </View>
          <View style={{ width: 46, height: 46, borderRadius: 16, backgroundColor: 'rgba(124,156,255,0.18)', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 22 }}>🎓</Text>
          </View>
        </View>

        <LinearGradient colors={['#536FE3', '#7656C9', '#3E347E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 28, padding: 20, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: 'rgba(255,255,255,0.08)', right: -52, top: -76 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View>
              <Text style={{ color: 'rgba(255,255,255,0.78)', fontSize: 11, fontWeight: '800', letterSpacing: 1.3 }}>{copy.goal.toUpperCase()}</Text>
              <Text style={{ color: '#fff', fontSize: 48, lineHeight: 56, fontWeight: '900', marginTop: 5 }}>{profile.targetBand.toFixed(1)}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.82)', fontSize: 12, marginTop: 1 }}>IELTS Academic · {lvl.cefr}</Text>
            </View>
            <View style={{ backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 9 }}>
              <Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>YOUR GOAL</Text>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '900', textAlign: 'center', marginTop: 2 }}>✦</Text>
            </View>
          </View>
          <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 16 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View>
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>{copy.current}</Text>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800', marginTop: 3 }}>{lvl.cefr} · {avg ? avg.toFixed(1) : lvl.band}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>{left !== null ? copy.examIn : copy.weekly}</Text>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800', marginTop: 3 }}>{left !== null ? `${left} ${copy.days}` : `3 / 5 ${copy.sessions}`}</Text>
            </View>
          </View>
          <Pressable onPress={() => onOpen('placement')} style={{ marginTop: 16, backgroundColor: '#fff', borderRadius: 15, paddingVertical: 13, alignItems: 'center' }}>
            <Text style={{ color: '#35438E', fontWeight: '900', fontSize: 13 }}>{copy.start}  →</Text>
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
              <Pressable onPress={onSettings}><Text style={{ color: C.acc, fontWeight: '800' }}>{copy.setup}</Text></Pressable>
            </View>
          </Glass>
        ) : null}

        <Pressable onPress={onLive} style={{ marginTop: 18 }}>
          <LinearGradient colors={['#1D9B83', '#246C89']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 24, padding: 17, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 52, height: 52, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 25 }}>🎙</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '900' }}>{copy.live}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, lineHeight: 17, marginTop: 3 }}>{copy.liveSub}</Text>
            </View>
            <Text style={{ color: '#fff', fontSize: 24 }}>›</Text>
          </LinearGradient>
        </Pressable>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 25, marginBottom: 12 }}>
          <View>
            <H2>{copy.skills}</H2>
            <Muted>{copy.continueSub}</Muted>
          </View>
          <Text style={{ color: C.acc, fontSize: 12, fontWeight: '800' }}>{copy.seeAll}</Text>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {SKILLS.map((skill) => (
            <Pressable key={skill.id} onPress={() => onOpen(skill.mode)} style={{ width: '48%', minHeight: 116, borderRadius: 21, borderWidth: 1, borderColor: C.border, backgroundColor: 'rgba(255,255,255,0.065)', padding: 14 }}>
              <View style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: skill.color + '24', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 20 }}>{skill.icon}</Text>
              </View>
              <Text style={{ color: C.text, fontSize: 14, fontWeight: '900', marginTop: 11 }}>{copy[skill.id]}</Text>
              <Text style={{ color: C.muted, fontSize: 11, marginTop: 3 }}>{copy[skill.desc]}</Text>
            </Pressable>
          ))}
        </View>

        <View style={{ marginTop: 25, marginBottom: 11 }}>
          <H2>{copy.continue}</H2>
          <Muted>{copy.subtitle}</Muted>
        </View>
        <View style={{ gap: 10 }}>
          {featured.map((id) => <ModeCard key={id} id={id} onOpen={onOpen} />)}
        </View>
      </ScrollView>
    </Screen>
  );
}

export function Practice({ onOpen }: { onOpen: (id: ModeId) => void }) {
  const { profile } = useStore();
  const lang = profile.uiLang;
  const groups: { title: string; skills: string[] }[] = [
    { title: 'Speaking', skills: ['speaking'] },
    { title: 'Writing', skills: ['writing'] },
    { title: 'Reading & Listening', skills: ['reading', 'listening'] },
    { title: lang === 'uz' ? 'Til bazasi' : lang === 'ru' ? 'Языковая база' : 'Language base', skills: ['language'] },
    { title: lang === 'uz' ? 'Reja va test' : lang === 'ru' ? 'План и тест' : 'Plan & test', skills: ['plan'] },
  ];
  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 14, paddingBottom: 120 }}>
        <H1>{t(lang, 'practice')}</H1>
        {groups.map((g) => {
          const list = MODES.filter((m) => g.skills.includes(m.skill));
          if (!list.length) return null;
          return (
            <View key={g.title} style={{ marginTop: 20 }}>
              <Muted style={{ marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>{g.title}</Muted>
              <View style={{ gap: 10 }}>
                {list.map((m) => <ModeCard key={m.id} id={m.id} onOpen={onOpen} />)}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </Screen>
  );
}
