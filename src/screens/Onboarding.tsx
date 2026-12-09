import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, Chip, Field, Glass, H1, H2, Muted, Screen } from '../components/ui';
import { BANDS, LEVELS } from '../lib/prompts';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import type { Lang, LevelId } from '../lib/types';

const COPY = {
  uz: {
    eyebrow: 'IELTSGA TAYYORLANISHNING YANGI USULI',
    title: 'Maqsadingizga\nishon bilan boring.',
    sub: 'Shaxsiy AI ustozingiz sizning darajangizga mos reja tuzadi va har bir ko‘nikmani rivojlantiradi.',
    profile: 'Siz haqingizda',
    name: 'Ismingiz',
    language: 'Tushuntirish tili',
    level: 'Hozirgi ingliz tili darajangiz',
    levelSub: 'Bilmasangiz, qisqa daraja testini bajaring.',
    target: 'IELTS maqsadingiz',
    date: 'Imtihon sanasi (ixtiyoriy)',
    dateHint: 'YYYY-MM-DD',
    test: 'Darajamni aniqlash',
    start: 'O‘qishni boshlash',
    footer: 'Istalgan vaqtda sozlamalardan o‘zgartirishingiz mumkin.',
  },
  en: {
    eyebrow: 'A SMARTER WAY TO PREPARE',
    title: 'Your IELTS goal.\nA clear path forward.',
    sub: 'Your personal AI tutor adapts to your level and helps you improve every IELTS skill.',
    profile: 'About you',
    name: 'Your name',
    language: 'Explanation language',
    level: 'Your current English level',
    levelSub: 'Not sure? Take a quick placement test.',
    target: 'Your IELTS target',
    date: 'Exam date (optional)',
    dateHint: 'YYYY-MM-DD',
    test: 'Find my level',
    start: 'Start learning',
    footer: 'You can change these details later in Settings.',
  },
  ru: {
    eyebrow: 'НОВЫЙ ПОДХОД К ПОДГОТОВКЕ',
    title: 'Ваша цель IELTS.\nПонятный путь к ней.',
    sub: 'Ваш личный ИИ-учитель адаптируется к уровню и помогает развивать все навыки IELTS.',
    profile: 'О вас',
    name: 'Ваше имя',
    language: 'Язык объяснений',
    level: 'Ваш текущий уровень английского',
    levelSub: 'Не уверены? Пройдите короткий тест.',
    target: 'Ваша цель IELTS',
    date: 'Дата экзамена (необязательно)',
    dateHint: 'ГГГГ-ММ-ДД',
    test: 'Определить мой уровень',
    start: 'Начать обучение',
    footer: 'Эти данные можно изменить позже в настройках.',
  },
} as const;

export default function Onboarding({ onTakeTest }: { onTakeTest: () => void }) {
  const { profile, setProfile } = useStore();
  const [name, setName] = useState(profile.name);
  const [lang, setLang] = useState<Lang>(profile.uiLang);
  const [level, setLevel] = useState<LevelId>(profile.level);
  const [band, setBand] = useState(profile.targetBand);
  const [date, setDate] = useState(profile.examDate);
  const copy = COPY[lang];

  const finish = (test: boolean) => {
    setProfile({ name: name.trim(), uiLang: lang, level, targetBand: band, examDate: date.trim(), onboarded: true });
    if (test) onTakeTest();
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingTop: 18, paddingBottom: 42 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
              <LinearGradient colors={[C.acc, C.acc2]} style={{ width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 19 }}>✦</Text>
              </LinearGradient>
              <Text style={{ color: C.text, fontSize: 16, fontWeight: '900', letterSpacing: 0.2 }}>IELTS AI</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 5 }}>
              <Chip label="UZ" active={lang === 'uz'} onPress={() => setLang('uz')} />
              <Chip label="RU" active={lang === 'ru'} onPress={() => setLang('ru')} />
              <Chip label="EN" active={lang === 'en'} onPress={() => setLang('en')} />
            </View>
          </View>

          <LinearGradient colors={['#293C83', '#55428F', '#202653']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 28, padding: 22, overflow: 'hidden' }}>
            <View style={{ position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,255,255,0.07)', right: -58, top: -60 }} />
            <Text style={{ color: '#C9D3FF', fontSize: 10, fontWeight: '900', letterSpacing: 1.8 }}>{copy.eyebrow}</Text>
            <Text style={{ color: '#fff', fontSize: 31, fontWeight: '900', lineHeight: 38, marginTop: 14 }}>{copy.title}</Text>
            <Text style={{ color: 'rgba(255,255,255,0.78)', fontSize: 13, lineHeight: 20, marginTop: 12 }}>{copy.sub}</Text>
            <View style={{ flexDirection: 'row', gap: 7, marginTop: 20, flexWrap: 'wrap' }}>
              {['🎙 Speaking', '✍️ Writing', '📖 Reading', '🎧 Listening'].map((x) => (
                <View key={x} style={{ backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7 }}>
                  <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{x}</Text>
                </View>
              ))}
            </View>
          </LinearGradient>

          <View style={{ marginTop: 24, marginBottom: 12 }}>
            <Text style={{ color: C.acc, fontSize: 10, fontWeight: '900', letterSpacing: 1.6 }}>01  ·  SET UP YOUR PLAN</Text>
            <H1>{copy.profile}</H1>
          </View>
          <Glass>
            <Field label={copy.name} value={name} onChangeText={setName} autoCapitalize="words" placeholder="Your name" />
            <Text style={{ color: C.muted, fontSize: 12, fontWeight: '700', marginTop: 18, marginBottom: 9 }}>{copy.language}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Chip label="O‘zbekcha" active={lang === 'uz'} onPress={() => setLang('uz')} />
              <Chip label="Русский" active={lang === 'ru'} onPress={() => setLang('ru')} />
              <Chip label="English" active={lang === 'en'} onPress={() => setLang('en')} />
            </View>
          </Glass>

          <View style={{ marginTop: 22, marginBottom: 12 }}>
            <Text style={{ color: C.acc, fontSize: 10, fontWeight: '900', letterSpacing: 1.6 }}>02  ·  YOUR STARTING POINT</Text>
            <H2>{copy.level}</H2>
            <Muted style={{ marginTop: 4 }}>{copy.levelSub}</Muted>
          </View>
          <View style={{ gap: 9 }}>
            {LEVELS.map((l) => {
              const selected = level === l.id;
              return (
                <Glass key={l.id} strong={selected} onPress={() => setLevel(l.id)} style={{ padding: 14, borderColor: selected ? C.acc : C.border, borderRadius: 19 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: C.text, fontWeight: '900', fontSize: 15 }}>{l.cefr} <Text style={{ color: C.muted, fontWeight: '600' }}>· {l.label[lang]}</Text></Text>
                      <Text style={{ color: C.muted, fontSize: 11, marginTop: 4 }}>IELTS {l.band}</Text>
                    </View>
                    <View style={{ width: 25, height: 25, borderRadius: 13, borderWidth: 1.5, borderColor: selected ? C.acc : C.muted, backgroundColor: selected ? C.acc : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                      {selected ? <Text style={{ color: '#fff', fontWeight: '900', fontSize: 14 }}>✓</Text> : null}
                    </View>
                  </View>
                </Glass>
              );
            })}
          </View>
          <Button variant="ghost" title={copy.test} onPress={() => finish(true)} style={{ marginTop: 10 }} />

          <View style={{ marginTop: 24, marginBottom: 12 }}>
            <Text style={{ color: C.acc, fontSize: 10, fontWeight: '900', letterSpacing: 1.6 }}>03  ·  YOUR TARGET</Text>
            <H2>{copy.target}</H2>
          </View>
          <Glass>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Muted>IELTS Academic</Muted>
              <Text style={{ color: C.acc, fontSize: 28, fontWeight: '900' }}>{band.toFixed(1)}</Text>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
              {BANDS.map((b) => <Chip key={b} label={b.toFixed(1)} active={band === b} onPress={() => setBand(b)} />)}
            </View>
            <Field label={copy.date} value={date} onChangeText={setDate} placeholder={copy.dateHint} keyboardType="numbers-and-punctuation" />
          </Glass>

          <Button title={copy.start} onPress={() => finish(false)} style={{ marginTop: 20 }} />
          <Muted style={{ textAlign: 'center', marginTop: 13, fontSize: 11 }}>{copy.footer}</Muted>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
