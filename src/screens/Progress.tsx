import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Glass, H1, H2, Muted, Screen } from '../components/ui';
import { t } from '../lib/i18n';
import { modeById } from '../lib/prompts';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import type { ModeId } from '../lib/types';

export default function Progress() {
  const { profile, history } = useStore();
  const lang = profile.uiLang;
  const last = history.slice(-14);
  const avg = history.length ? history.reduce((a, h) => a + h.band, 0) / history.length : 0;
  const best = history.length ? Math.max(...history.map((h) => h.band)) : 0;

  const bySkill = new Map<string, number[]>();
  history.forEach((h) => {
    const sk = modeById(h.mode as ModeId).skill;
    bySkill.set(sk, [...(bySkill.get(sk) ?? []), h.band]);
  });

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 14, paddingBottom: 120 }}>
        <H1>{t(lang, 'progress')}</H1>

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
          <Glass style={{ flex: 1, padding: 14 }}>
            <Muted>{t(lang, 'avgBand')}</Muted>
            <Text style={{ color: C.ok, fontSize: 30, fontWeight: '900' }}>{avg ? avg.toFixed(1) : '—'}</Text>
          </Glass>
          <Glass style={{ flex: 1, padding: 14 }}>
            <Muted>Best</Muted>
            <Text style={{ color: C.acc, fontSize: 30, fontWeight: '900' }}>{best ? best.toFixed(1) : '—'}</Text>
          </Glass>
          <Glass style={{ flex: 1, padding: 14 }}>
            <Muted>{t(lang, 'targetBand')}</Muted>
            <Text style={{ color: C.acc2, fontSize: 30, fontWeight: '900' }}>{profile.targetBand.toFixed(1)}</Text>
          </Glass>
        </View>

        {history.length === 0 ? (
          <Glass style={{ marginTop: 16 }}>
            <Muted>{t(lang, 'noHistory')}</Muted>
          </Glass>
        ) : (
          <>
            <Glass style={{ marginTop: 16 }}>
              <H2>Band</H2>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 130, marginTop: 14, gap: 6 }}>
                {last.map((h) => (
                  <View key={h.id} style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={{ color: C.muted, fontSize: 9, marginBottom: 3 }}>{h.band.toFixed(1)}</Text>
                    <View
                      style={{
                        width: '100%',
                        height: Math.max(8, (h.band / 9) * 100),
                        borderRadius: 8,
                        backgroundColor: h.band >= profile.targetBand ? C.ok : C.acc,
                        opacity: 0.9,
                      }}
                    />
                  </View>
                ))}
              </View>
            </Glass>

            <Glass style={{ marginTop: 14 }}>
              <H2>Skills</H2>
              {[...bySkill.entries()].map(([sk, arr]) => {
                const a = arr.reduce((x, y) => x + y, 0) / arr.length;
                return (
                  <View key={sk} style={{ marginTop: 12 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={{ color: C.text, textTransform: 'capitalize' }}>{sk}</Text>
                      <Text style={{ color: C.muted }}>{a.toFixed(1)}</Text>
                    </View>
                    <View style={{ height: 8, borderRadius: 4, backgroundColor: C.glassStrong, marginTop: 6 }}>
                      <View style={{ width: `${Math.min(100, (a / 9) * 100)}%`, height: 8, borderRadius: 4, backgroundColor: C.acc }} />
                    </View>
                  </View>
                );
              })}
            </Glass>

            <Glass style={{ marginTop: 14 }}>
              <H2>History</H2>
              {history
                .slice(-15)
                .reverse()
                .map((h) => (
                  <View key={h.id} style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
                    <Text style={{ color: C.text }}>
                      {modeById(h.mode as ModeId).icon} {modeById(h.mode as ModeId).title[lang]}
                    </Text>
                    <Text style={{ color: C.ok, fontWeight: '800' }}>{h.band.toFixed(1)}</Text>
                  </View>
                ))}
            </Glass>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
