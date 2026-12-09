import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button, Glass, H1, H2, Muted, Screen } from '../components/ui';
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

export function ModeCard({ id, onOpen }: { id: ModeId; onOpen: (id: ModeId) => void }) {
  const { profile } = useStore();
  const m = modeById(id);
  return (
    <Glass onPress={() => onOpen(id)} style={{ padding: 14, borderRadius: 22 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 46, height: 46, borderRadius: 16, backgroundColor: C.glassStrong, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 22 }}>{m.icon}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: C.text, fontWeight: '700', fontSize: 15 }}>{m.title[profile.uiLang]}</Text>
          <Muted>{m.desc[profile.uiLang]}</Muted>
        </View>
        <Text style={{ color: C.muted, fontSize: 20 }}>›</Text>
      </View>
    </Glass>
  );
}

export default function Home({ onOpen, onLive, onSettings }: { onOpen: (id: ModeId) => void; onLive: () => void; onSettings: () => void }) {
  const { profile, active, history } = useStore();
  const lang = profile.uiLang;
  const lvl = LEVELS.find((l) => l.id === profile.level)!;
  const left = daysLeft(profile.examDate);
  const avg = history.length ? history.reduce((a, h) => a + h.band, 0) / history.length : null;

  const featured: ModeId[] = profile.level === 'A2' ? ['vocab', 'grammar', 'speaking1'] : profile.level === 'B1' ? ['speaking1', 'writing2', 'vocab'] : ['mock_speaking', 'writing2', 'reading'];

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 14, paddingBottom: 120 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Muted>{t(lang, 'hello')}</Muted>
            <H1>{profile.name || 'My Ai Teacher'} 👋</H1>
          </View>
          <Glass style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16 }}>
            <Text style={{ color: C.text, fontWeight: '800' }}>
              {lvl.cefr} → {profile.targetBand.toFixed(1)}
            </Text>
          </Glass>
        </View>

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
          <Glass style={{ flex: 1, padding: 14 }}>
            <Muted>{t(lang, 'avgBand')}</Muted>
            <Text style={{ color: C.ok, fontSize: 28, fontWeight: '900', marginTop: 4 }}>{avg ? avg.toFixed(1) : '—'}</Text>
          </Glass>
          <Glass style={{ flex: 1, padding: 14 }}>
            <Muted>{left !== null ? t(lang, 'daysLeft') : t(lang, 'sessions')}</Muted>
            <Text style={{ color: C.acc, fontSize: 28, fontWeight: '900', marginTop: 4 }}>{left !== null ? left : history.length}</Text>
          </Glass>
        </View>

        {!active ? (
          <Glass style={{ marginTop: 14, borderColor: C.warn }}>
            <H2>🔑 {t(lang, 'noKeyTitle')}</H2>
            <Muted style={{ marginTop: 6 }}>{t(lang, 'noKeyBody')}</Muted>
            <Button title={t(lang, 'openSettings')} onPress={onSettings} style={{ marginTop: 12 }} />
          </Glass>
        ) : null}

        <Pressable onPress={onLive} style={{ marginTop: 16 }}>
          <LinearGradient colors={[C.acc, C.acc2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 20, borderRadius: 28 }}>
            <Text style={{ fontSize: 30 }}>🎙</Text>
            <Text style={{ color: '#fff', fontSize: 20, fontWeight: '900', marginTop: 6 }}>{t(lang, 'liveTitle')}</Text>
            <Text style={{ color: 'rgba(255,255,255,0.85)', marginTop: 4, lineHeight: 19 }}>{t(lang, 'liveSub')}</Text>
          </LinearGradient>
        </Pressable>

        <View style={{ marginTop: 22, marginBottom: 10 }}>
          <H2>{t(lang, 'continue')}</H2>
        </View>
        <View style={{ gap: 10 }}>
          {featured.map((id) => (
            <ModeCard key={id} id={id} onOpen={onOpen} />
          ))}
          <ModeCard id="placement" onOpen={onOpen} />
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
    { title: lang === 'uz' ? 'Til bazasi' : lang === 'ru' ? 'База языка' : 'Language base', skills: ['language'] },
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
                {list.map((m) => (
                  <ModeCard key={m.id} id={m.id} onOpen={onOpen} />
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </Screen>
  );
}
