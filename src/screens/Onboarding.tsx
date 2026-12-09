import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { Button, Chip, Field, Glass, H1, H2, Muted, Screen } from '../components/ui';
import { t } from '../lib/i18n';
import { BANDS, LEVELS } from '../lib/prompts';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import type { Lang, LevelId } from '../lib/types';

export default function Onboarding({ onTakeTest }: { onTakeTest: () => void }) {
  const { profile, setProfile } = useStore();
  const [name, setName] = useState(profile.name);
  const [lang, setLang] = useState<Lang>(profile.uiLang);
  const [level, setLevel] = useState<LevelId>(profile.level);
  const [band, setBand] = useState(profile.targetBand);
  const [date, setDate] = useState(profile.examDate);

  const finish = (test: boolean) => {
    setProfile({ name: name.trim(), uiLang: lang, level, targetBand: band, examDate: date.trim(), onboarded: true });
    if (test) onTakeTest();
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingVertical: 24, paddingBottom: 60 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={{ alignItems: 'center', marginBottom: 22 }}>
            <Glass strong style={{ width: 84, height: 84, borderRadius: 28, alignItems: 'center', justifyContent: 'center', padding: 0 }}>
              <Text style={{ fontSize: 40 }}>🎓</Text>
            </Glass>
            <View style={{ height: 14 }} />
            <H1>{t(lang, 'welcome')}</H1>
            <Muted style={{ textAlign: 'center', marginTop: 6, maxWidth: 320 }}>{t(lang, 'welcomeSub')}</Muted>
          </View>

          <Glass>
            <Field label={t(lang, 'yourName')} value={name} onChangeText={setName} autoCapitalize="words" placeholder="Muhammadsohib" />

            <Text style={{ color: C.muted, fontSize: 12, marginTop: 16, marginBottom: 8 }}>{t(lang, 'explainIn')}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Chip label="O'zbekcha" active={lang === 'uz'} onPress={() => setLang('uz')} />
              <Chip label="Русский" active={lang === 'ru'} onPress={() => setLang('ru')} />
              <Chip label="English" active={lang === 'en'} onPress={() => setLang('en')} />
            </View>
          </Glass>

          <View style={{ height: 14 }} />
          <Glass>
            <H2>{t(lang, 'yourLevel')}</H2>
            <View style={{ marginTop: 10, gap: 8 }}>
              {LEVELS.map((l) => (
                <Glass
                  key={l.id}
                  strong={level === l.id}
                  onPress={() => setLevel(l.id)}
                  style={[{ padding: 12, borderRadius: 16 }, level === l.id && { borderColor: C.acc }]}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View>
                      <Text style={{ color: C.text, fontWeight: '700', fontSize: 15 }}>
                        {l.cefr} · {l.label[lang]}
                      </Text>
                      <Muted>IELTS ≈ {l.band}</Muted>
                    </View>
                    {level === l.id ? <Text style={{ color: C.ok, fontSize: 20 }}>✓</Text> : null}
                  </View>
                </Glass>
              ))}
            </View>
            <Button variant="ghost" title={t(lang, 'notSure')} onPress={() => finish(true)} style={{ marginTop: 12 }} />
          </Glass>

          <View style={{ height: 14 }} />
          <Glass>
            <H2>{t(lang, 'targetBand')}</H2>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
              {BANDS.map((b) => (
                <Chip key={b} label={b.toFixed(1)} active={band === b} onPress={() => setBand(b)} />
              ))}
            </View>
            <Field label={t(lang, 'examDate')} value={date} onChangeText={setDate} placeholder="2027-02-14" keyboardType="numbers-and-punctuation" />
          </Glass>

          <View style={{ height: 18 }} />
          <Button title={t(lang, 'start')} onPress={() => finish(false)} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
