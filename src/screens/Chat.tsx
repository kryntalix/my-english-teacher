import { LinearGradient } from 'expo-linear-gradient';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chip, Glass, Muted, Screen } from '../components/ui';
import { t } from '../lib/i18n';
import { chatStream, Msg } from '../lib/llm';
import { modeById, starterMessage, systemPrompt } from '../lib/prompts';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { cleanForSpeech, englishOnly, SpeechQueue } from '../lib/tts';
import type { ChatMsg, LevelId, ModeId } from '../lib/types';

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function RichText({ text, color = C.text }: { text: string; color?: string }) {
  const lines = text.split('\n');
  return (
    <View>
      {lines.map((ln, i) => {
        const head = ln.match(/^#{1,4}\s+(.*)/);
        const content = head ? head[1] : ln;
        const parts = content.split(/(\*\*[^*]+\*\*)/g);
        return (
          <Text
            key={i}
            style={{ color, fontSize: head ? 16 : 15, lineHeight: 22, fontWeight: head ? '800' : '400', marginTop: head ? 8 : 0 }}
          >
            {parts.map((p, j) =>
              p.startsWith('**') && p.endsWith('**') ? (
                <Text key={j} style={{ fontWeight: '800' }}>
                  {p.slice(2, -2)}
                </Text>
              ) : (
                p
              ),
            )}
          </Text>
        );
      })}
    </View>
  );
}

function Bubble({ m, onPlay, showScript, toggleScript, lang }: { m: ChatMsg; onPlay: (txt: string) => void; showScript: boolean; toggleScript: () => void; lang: any }) {
  const isMe = m.role === 'user';
  const scriptMatch = m.content.match(/\[SCRIPT\]([\s\S]*?)(\[\/SCRIPT\]|$)/);
  const visible = scriptMatch ? m.content.replace(/\[SCRIPT\][\s\S]*?(\[\/SCRIPT\]|$)/, '').trim() : m.content;
  const band = !isMe ? m.content.match(/^\s*\**Band:?\**\s*([0-9](?:\.[05])?)/i) : null;

  if (isMe)
    return (
      <View style={{ alignSelf: 'flex-end', maxWidth: '86%', marginVertical: 5 }}>
        <LinearGradient colors={[C.acc, C.acc2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 12, borderRadius: 20, borderBottomRightRadius: 6 }}>
          <Text style={{ color: '#fff', fontSize: 15, lineHeight: 21 }}>{m.content}</Text>
        </LinearGradient>
      </View>
    );

  return (
    <View style={{ alignSelf: 'stretch', marginVertical: 5, paddingRight: 28 }}>
      <Glass style={[{ padding: 14, borderRadius: 20, borderBottomLeftRadius: 6 }, band && { borderColor: 'rgba(94,230,176,0.5)', backgroundColor: 'rgba(94,230,176,0.08)' }]}>
        {band ? <Text style={{ color: C.ok, fontSize: 30, fontWeight: '900', marginBottom: 4 }}>Band {band[1]}</Text> : null}
        {scriptMatch ? (
          <View style={{ marginBottom: 10, gap: 8 }}>
            <Pressable onPress={() => onPlay(scriptMatch[1])}>
              <LinearGradient colors={[C.acc, C.acc2]} style={{ padding: 12, borderRadius: 14, alignItems: 'center' }}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>▶  {t(lang, 'playAudio')}</Text>
              </LinearGradient>
            </Pressable>
            <Pressable onPress={toggleScript}>
              <Text style={{ color: C.muted, fontSize: 12, textAlign: 'center' }}>{showScript ? t(lang, 'hideScript') : t(lang, 'showScript')}</Text>
            </Pressable>
            {showScript ? <RichText text={scriptMatch[1].trim()} color={C.muted} /> : null}
          </View>
        ) : null}
        <RichText text={visible || '…'} />
        {!scriptMatch ? (
          <Pressable onPress={() => onPlay(m.content)} style={{ marginTop: 8, alignSelf: 'flex-start' }}>
            <Text style={{ color: C.muted, fontSize: 12 }}>🔊 {t(lang, 'voice')}</Text>
          </Pressable>
        ) : null}
      </Glass>
    </View>
  );
}

function PrepTimer({ lang }: { lang: any }) {
  const [phase, setPhase] = useState<'idle' | 'prep' | 'talk'>('idle');
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (phase === 'idle') return;
    const id = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          if (phase === 'prep') {
            setPhase('talk');
            return 120;
          }
          setPhase('idle');
          return 0;
        }
        return l - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return (
    <Glass style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, marginBottom: 8 }}>
      <Text style={{ color: phase === 'talk' ? C.ok : phase === 'prep' ? C.warn : C.muted, fontWeight: '800', fontSize: 18 }}>
        {phase === 'idle' ? '⏱ 1:00 + 2:00' : `${phase === 'prep' ? t(lang, 'prep') : t(lang, 'speakTimer')} ${mm}:${ss}`}
      </Text>
      <Chip
        label={phase === 'idle' ? '▶ Start' : '■'}
        onPress={() => {
          if (phase === 'idle') {
            setPhase('prep');
            setLeft(60);
          } else {
            setPhase('idle');
            setLeft(0);
          }
        }}
      />
    </Glass>
  );
}

export default function Chat({ modeId, onBack, onProfileLevel }: { modeId: ModeId; onBack: () => void; onProfileLevel: (lvl: LevelId, band: number) => void }) {
  const { profile, active, tts, addHistory } = useStore();
  const lang = profile.uiLang;
  const mode = modeById(modeId);
  const insets = useSafeAreaInsets();

  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [rec, setRec] = useState(false);
  const [autoVoice, setAutoVoice] = useState(modeId === 'listening' || modeId === 'pronunciation');
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const [err, setErr] = useState('');

  const listRef = useRef<FlatList<ChatMsg>>(null);
  const abortRef = useRef<AbortController | null>(null);
  const speakerRef = useRef<SpeechQueue | null>(null);
  const histRef = useRef<Msg[]>([]);
  const sys = useMemo(() => systemPrompt(profile, modeId), [profile, modeId]);

  const speak = useCallback(
    (txt: string, all = false) => {
      speakerRef.current?.stop();
      const q = new SpeechQueue(tts);
      speakerRef.current = q;
      const body = all ? cleanForSpeech(txt) : englishOnly(cleanForSpeech(txt)) || cleanForSpeech(txt);
      q.push(body.slice(0, 1800));
    },
    [tts],
  );

  const run = useCallback(
    async (userText: string, hidden: boolean) => {
      if (!active) {
        setErr(t(lang, 'noKeyBody'));
        return;
      }
      setErr('');
      const userMsg: ChatMsg = { id: uid(), role: 'user', content: userText };
      const aiMsg: ChatMsg = { id: uid(), role: 'assistant', content: '' };
      setMsgs((prev) => (hidden ? [...prev, aiMsg] : [...prev, userMsg, aiMsg]));
      histRef.current.push({ role: 'user', content: userText });
      setBusy(true);
      const ctl = new AbortController();
      abortRef.current = ctl;
      try {
        const full = await chatStream(
          active,
          [{ role: 'system', content: sys }, ...histRef.current.slice(-24)],
          (_d, all) => setMsgs((prev) => prev.map((m) => (m.id === aiMsg.id ? { ...m, content: all } : m))),
          { signal: ctl.signal },
        );
        histRef.current.push({ role: 'assistant', content: full });
        setMsgs((prev) => prev.map((m) => (m.id === aiMsg.id ? { ...m, content: full } : m)));

        const bm = full.match(/^\s*\**Band:?\**\s*([0-9](?:\.[05])?)/im);
        if (bm && mode.scored) addHistory(mode.id, parseFloat(bm[1]));
        if (modeId === 'placement') {
          const lv = full.match(/LEVEL:\s*(A2|B1|B2|C1)/i);
          const bd = full.match(/BAND:\s*([0-9](?:\.[05])?)/i);
          if (lv) onProfileLevel(lv[1].toUpperCase() as LevelId, bd ? parseFloat(bd[1]) : 0);
        }
        if (autoVoice || modeId === 'listening') {
          const sc = full.match(/\[SCRIPT\]([\s\S]*?)\[\/SCRIPT\]/);
          if (sc) speak(sc[1], true);
          else if (autoVoice) speak(full);
        }
      } catch (e: any) {
        if (e?.name !== 'AbortError') {
          setErr(`${t(lang, 'error')}: ${e?.message ?? e}`);
          histRef.current.pop();
          setMsgs((prev) => prev.filter((m) => m.id !== aiMsg.id || m.content));
        }
      } finally {
        setBusy(false);
      }
    },
    [active, addHistory, autoVoice, lang, mode.id, mode.scored, modeId, onProfileLevel, speak, sys],
  );

  // first message from the teacher
  useEffect(() => {
    void run(starterMessage(modeId, profile), true);
    return () => {
      abortRef.current?.abort();
      speakerRef.current?.stop();
      try {
        ExpoSpeechRecognitionModule.abort();
      } catch {
        /* ignore */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const id = setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(id);
  }, [msgs]);

  // dictation
  useSpeechRecognitionEvent('result', (e) => {
    const tr = e.results[0]?.transcript;
    if (tr) setInput(tr);
  });
  useSpeechRecognitionEvent('end', () => setRec(false));
  useSpeechRecognitionEvent('error', () => setRec(false));

  const toggleMic = async () => {
    if (rec) {
      ExpoSpeechRecognitionModule.stop();
      return;
    }
    const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!perm.granted) {
      setErr(t(lang, 'micDenied'));
      return;
    }
    speakerRef.current?.stop();
    setRec(true);
    ExpoSpeechRecognitionModule.start({ lang: 'en-US', interimResults: true, continuous: false });
  };

  const send = () => {
    const v = input.trim();
    if (!v || busy) return;
    setInput('');
    void run(v, false);
  };

  const chips: { label: string; text: string }[] = [
    { label: t(lang, 'next'), text: 'Give me the next question / task.' },
    { label: t(lang, 'evaluate'), text: 'Please evaluate my last answer in detail with a Band score.' },
    { label: t(lang, 'modelAnswer'), text: 'Show a Band 8+ model answer for this task.' },
    { label: t(lang, 'explainMore'), text: `Explain the last feedback in simple ${lang === 'uz' ? 'Uzbek' : lang === 'ru' ? 'Russian' : 'English'} with one more example.` },
  ];

  return (
    <Screen>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }} keyboardVerticalOffset={0}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 10 }}>
          <Pressable onPress={onBack} hitSlop={12}>
            <Glass style={{ width: 42, height: 42, padding: 0, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: C.text, fontSize: 18 }}>‹</Text>
            </Glass>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.text, fontSize: 17, fontWeight: '800' }}>
              {mode.icon} {mode.title[lang]}
            </Text>
            <Muted>{active ? `${active.label} · ${active.model}` : '—'}</Muted>
          </View>
          <Chip label={autoVoice ? '🔊' : '🔇'} active={autoVoice} onPress={() => { setAutoVoice((v) => !v); speakerRef.current?.stop(); }} />
        </View>

        {modeId === 'speaking2' || modeId === 'mock_speaking' ? <PrepTimer lang={lang} /> : null}

        <FlatList
          ref={listRef}
          data={msgs}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => (
            <Bubble
              m={item}
              lang={lang}
              onPlay={(txt) => speak(txt, /\[SCRIPT\]/.test(item.content))}
              showScript={!!shown[item.id]}
              toggleScript={() => setShown((s) => ({ ...s, [item.id]: !s[item.id] }))}
            />
          )}
          contentContainerStyle={{ paddingVertical: 8 }}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={busy && !msgs[msgs.length - 1]?.content ? <Muted style={{ padding: 8 }}>●●●</Muted> : undefined}
        />

        {err ? (
          <Glass style={{ padding: 10, borderColor: C.bad, marginBottom: 6 }}>
            <Text style={{ color: C.bad, fontSize: 13 }}>{err}</Text>
          </Glass>
        ) : null}

        <FlatList
          horizontal
          data={chips}
          keyExtractor={(c) => c.label}
          renderItem={({ item }) => <Chip label={item.label} onPress={() => !busy && run(item.text, true)} style={{ marginRight: 8 }} />}
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0, marginBottom: 8 }}
        />

        <Glass strong style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 8, borderRadius: 24, marginBottom: Math.max(insets.bottom, 10) }}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder={t(lang, 'typeAnswer')}
            placeholderTextColor="rgba(154,166,207,0.7)"
            multiline
            style={{ flex: 1, color: C.text, fontSize: 15, maxHeight: 130, minHeight: 42, paddingHorizontal: 10, paddingTop: 10 }}
          />
          <Pressable onPress={send} disabled={busy || !input.trim()} style={{ opacity: busy || !input.trim() ? 0.4 : 1 }}>
            <Glass style={{ width: 44, height: 44, padding: 0, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#fff', fontSize: 18 }}>➤</Text>
            </Glass>
          </Pressable>
          <Pressable onPress={toggleMic}>
            <LinearGradient colors={rec ? [C.bad, C.warn] : [C.acc, C.acc2]} style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#fff', fontSize: 20 }}>{rec ? '■' : '🎙'}</Text>
            </LinearGradient>
          </Pressable>
        </Glass>
      </KeyboardAvoidingView>
    </Screen>
  );
}
