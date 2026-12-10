import React, { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Alert, KeyboardAvoidingView, Linking, ScrollView, Text, View } from 'react-native';
import { Button, Chip, Field, Glass, H1, H2, Muted, Wrap } from '../components/ui';
import { t } from '../lib/i18n';
import { listModels, testProvider } from '../lib/llm';
import { BANDS, LEVELS } from '../lib/prompts';
import { newProvider, PRESETS, presetById } from '../lib/providers';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import type { Provider } from '../lib/types';

function ProviderCard({ p }: { p: Provider }) {
  const { profile, saveProvider, removeProvider, setActive, active } = useStore();
  const lang = profile.uiLang;
  const preset = presetById(p.presetId);
  const [draft, setDraft] = useState<Provider>(p);
  const [open, setOpen] = useState(!p.apiKey);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [models, setModels] = useState<string[]>([]);
  const isActive = active?.id === p.id;

  const patch = (x: Partial<Provider>) => setDraft((d) => ({ ...d, ...x }));

  const test = async () => {
    setBusy(true);
    setStatus(null);
    try {
      const out = await testProvider(draft);
      setStatus({ ok: true, text: `${t(lang, 'ok')}: ${out.slice(0, 40)}` });
      saveProvider(draft);
    } catch (e: any) {
      setStatus({ ok: false, text: String(e?.message ?? e).slice(0, 220) });
    }
    setBusy(false);
  };

  const load = async () => {
    setBusy(true);
    try {
      const m = await listModels(draft);
      setModels(m.slice(0, 400));
      setStatus({ ok: true, text: `${m.length} models` });
    } catch (e: any) {
      setStatus({ ok: false, text: String(e?.message ?? e).slice(0, 220) });
    }
    setBusy(false);
  };

  return (
    <Glass style={[{ marginTop: 12 }, isActive && { borderColor: C.ok }]}>
      <Glass onPress={() => setOpen(!open)} style={{ backgroundColor: 'transparent', borderWidth: 0, padding: 0, shadowOpacity: 0, elevation: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.text, fontWeight: '800', fontSize: 15 }}>{p.label}</Text>
            <Muted>{p.model || '—'}</Muted>
          </View>
          {isActive ? <Text style={{ color: C.ok, fontWeight: '700' }}>● {t(lang, 'activeNow')}</Text> : <Text style={{ color: C.muted }}>{open ? '▴' : '▾'}</Text>}
        </View>
      </Glass>

      {open ? (
        <View>
          <Muted style={{ marginTop: 10 }}>{preset.note}</Muted>
          <Field label={t(lang, 'baseUrl')} value={draft.baseUrl} onChangeText={(v) => patch({ baseUrl: v })} keyboardType="url" />
          <Field label={t(lang, 'apiKey')} value={draft.apiKey} onChangeText={(v) => patch({ apiKey: v })} secureTextEntry placeholder={preset.keyHint} />
          <Field label={t(lang, 'model')} value={draft.model} onChangeText={(v) => patch({ model: v })} />

          {models.length ? (
            <ScrollView style={{ maxHeight: 160, marginTop: 8 }} nestedScrollEnabled>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {models.map((m) => (
                  <Chip key={m} label={m} active={draft.model === m} onPress={() => patch({ model: m })} />
                ))}
              </View>
            </ScrollView>
          ) : null}

          {status ? <Text style={{ color: status.ok ? C.ok : C.bad, fontSize: 12, marginTop: 10 }}>{status.text}</Text> : null}

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            <Button title={t(lang, 'test')} onPress={test} loading={busy} style={{ flex: 1 }} disabled={!draft.apiKey} />
            <Button variant="ghost" title={t(lang, 'fetchModels')} onPress={load} disabled={busy || !draft.apiKey} style={{ flex: 1 }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <Button variant="ghost" title={t(lang, 'save')} onPress={() => { saveProvider(draft); setStatus({ ok: true, text: '✓' }); }} style={{ flex: 1 }} />
            {!isActive ? <Button variant="ghost" title={t(lang, 'makeActive')} onPress={() => { saveProvider(draft); setActive(p.id); }} style={{ flex: 1 }} /> : null}
            <Button variant="danger" title={t(lang, 'delete')} onPress={() => removeProvider(p.id)} style={{ flex: 0.8 }} />
          </View>
          {preset.getKeyUrl ? (
            <Text onPress={() => Linking.openURL(preset.getKeyUrl)} style={{ color: C.acc, fontSize: 12, marginTop: 12 }}>
              🔗 {preset.getKeyUrl}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Glass>
  );
}

export default function Settings({ embedded = false }: { embedded?: boolean }) {
  const { profile, setProfile, providers, saveProvider, tts, setTts, resetAll } = useStore();
  const lang = profile.uiLang;
  const nvidia = providers.find((p) => p.presetId === 'nvidia');

  return (
    <Wrap embedded={embedded}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: 14, paddingBottom: 140 }}>
          <View style={{ marginBottom: 18 }}>
            <Text style={{ color: C.acc, fontSize: 10, fontWeight: '900', letterSpacing: 1.8 }}>YOUR SPACE</Text>
            <H1>{t(lang, 'settings')}</H1>
            <Muted style={{ marginTop: 4 }}>Your profile, AI tutor, voice and learning preferences.</Muted>
          </View>
          <LinearGradient colors={['#EF6D29', '#453027', '#161316']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 23, padding: 17, marginBottom: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13 }}>
              <View style={{ width: 52, height: 52, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#fff', fontSize: 23, fontWeight: '900' }}>{(profile.name || 'U').trim().charAt(0).toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#fff', fontSize: 17, fontWeight: '900' }}>{profile.name || 'IELTS learner'}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11, marginTop: 3 }}>{profile.level} · Target Band {profile.targetBand.toFixed(1)}</Text>
              </View>
              <Text style={{ color: '#fff', fontSize: 21 }}>✦</Text>
            </View>
          </LinearGradient>

          {/* AI KEYS */}
          <View style={{ marginTop: 22, marginBottom: 2 }}>
            <Text style={{ color: C.acc, fontSize: 10, fontWeight: '900', letterSpacing: 1.5 }}>AI CONFIGURATION</Text>
            <H2>🔑 {t(lang, 'aiKeys')}</H2>
            <Muted style={{ marginTop: 4 }}>{t(lang, 'keysLocal')}</Muted>
          </View>

          {providers.map((p) => (
            <ProviderCard key={p.id} p={p} />
          ))}

          <Muted style={{ marginTop: 16, marginBottom: 8 }}>{t(lang, 'addProvider')}</Muted>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {PRESETS.map((pr) => (
              <Chip key={pr.id} label={`+ ${pr.label}`} onPress={() => saveProvider(newProvider(pr.id))} />
            ))}
          </View>

          {/* VOICE */}
          <View style={{ marginTop: 28, marginBottom: 2 }}>
            <Text style={{ color: C.acc, fontSize: 10, fontWeight: '900', letterSpacing: 1.5 }}>VOICE EXPERIENCE</Text>
            <H2>🔊 {t(lang, 'voiceSettings')}</H2>
          </View>
          <Glass style={{ marginTop: 10 }}>
            <Muted>LIVE AI voice pipeline: NVIDIA Whisper Large-v3 converts your speech to text, then NVIDIA Magpie Aria (US female voice) reads the AI response. Both use the NVIDIA provider key saved above. If a speech service is unavailable, the app reports the error and uses the phone voice for TTS fallback.</Muted>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <Chip label={t(lang, 'deviceVoice')} active={tts.engine === 'device'} onPress={() => setTts({ engine: 'device' })} />
              <Chip label={t(lang, 'nvidiaVoice')} active={tts.engine === 'nvidia'} onPress={() => setTts({ engine: 'nvidia', nvidiaKey: tts.nvidiaKey || nvidia?.apiKey || '' })} />
            </View>
            {tts.engine === 'nvidia' ? (
              <>
                <Field label="NVIDIA API key (nvapi-...)" value={tts.nvidiaKey} onChangeText={(v) => setTts({ nvidiaKey: v })} secureTextEntry />
                <Field label="Voice" value={tts.nvidiaVoice} onChangeText={(v) => setTts({ nvidiaVoice: v })} />
                <Muted style={{ marginTop: 8 }}>Live AI always uses Magpie-Multilingual.EN-US.Aria. The saved NVIDIA provider key is reused automatically; this field is an optional dedicated TTS key.</Muted>
              </>
            ) : null}
            <Muted style={{ marginTop: 14, marginBottom: 8 }}>Accent</Muted>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Chip label="US" active={tts.accent === 'en-US'} onPress={() => setTts({ accent: 'en-US' })} />
              <Chip label="UK" active={tts.accent === 'en-GB'} onPress={() => setTts({ accent: 'en-GB' })} />
            </View>
            <Muted style={{ marginTop: 14, marginBottom: 8 }}>Speed</Muted>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[0.8, 0.95, 1.1].map((r) => (
                <Chip key={r} label={`${r}x`} active={tts.rate === r} onPress={() => setTts({ rate: r })} />
              ))}
            </View>
          </Glass>

          {/* PROFILE */}
          <View style={{ marginTop: 28, marginBottom: 2 }}>
            <Text style={{ color: C.acc, fontSize: 10, fontWeight: '900', letterSpacing: 1.5 }}>YOUR LEARNING IDENTITY</Text>
            <H2>👤 {t(lang, 'profile')}</H2>
          </View>
          <Glass style={{ marginTop: 10 }}>
            <Field label={t(lang, 'yourName')} value={profile.name} onChangeText={(v) => setProfile({ name: v })} autoCapitalize="words" />
            <Muted style={{ marginTop: 14, marginBottom: 8 }}>{t(lang, 'explainIn')}</Muted>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Chip label="O'zbekcha" active={lang === 'uz'} onPress={() => setProfile({ uiLang: 'uz' })} />
              <Chip label="Русский" active={lang === 'ru'} onPress={() => setProfile({ uiLang: 'ru' })} />
              <Chip label="English" active={lang === 'en'} onPress={() => setProfile({ uiLang: 'en' })} />
            </View>
            <Muted style={{ marginTop: 14, marginBottom: 8 }}>{t(lang, 'yourLevel')}</Muted>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {LEVELS.map((l) => (
                <Chip key={l.id} label={`${l.cefr} ${l.label[lang]}`} active={profile.level === l.id} onPress={() => setProfile({ level: l.id })} />
              ))}
            </View>
            <Muted style={{ marginTop: 14, marginBottom: 8 }}>{t(lang, 'targetBand')}</Muted>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {BANDS.map((b) => (
                <Chip key={b} label={b.toFixed(1)} active={profile.targetBand === b} onPress={() => setProfile({ targetBand: b })} />
              ))}
            </View>
            <Field label={t(lang, 'examDate')} value={profile.examDate} onChangeText={(v) => setProfile({ examDate: v })} placeholder="2027-02-14" />
          </Glass>

          <Button
            variant="danger"
            title={t(lang, 'reset')}
            style={{ marginTop: 24 }}
            onPress={() => Alert.alert(t(lang, 'reset'), '?', [{ text: 'Cancel', style: 'cancel' }, { text: 'OK', style: 'destructive', onPress: () => void resetAll() }])}
          />
          <Muted style={{ textAlign: 'center', marginTop: 16 }}>My Ai Teacher · v1.0</Muted>
        </ScrollView>
      </KeyboardAvoidingView>
    </Wrap>
  );
}
