import { LinearGradient } from 'expo-linear-gradient';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, ScrollViewInstance, Text, View } from 'react-native';
import { Button, Chip, Glass, H1, Muted, Screen } from '../components/ui';
import { t } from '../lib/i18n';
import { chatStream, Msg } from '../lib/llm';
import { LIVE_TOPICS, LiveTopic, livePrompt } from '../lib/prompts';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { SentenceSplitter, SpeechQueue } from '../lib/tts';

type Phase = 'idle' | 'listening' | 'thinking' | 'speaking';
interface Turn {
  who: 'me' | 'teacher';
  text: string;
}

const TOPIC_LABEL: Record<LiveTopic, string> = {
  part1: 'Part 1',
  part2: 'Part 2',
  part3: 'Part 3',
  free: 'Free chat',
  interview: 'Interview',
};

export default function Live({ onNeedKey }: { onNeedKey: () => void }) {
  const { profile, active, tts } = useStore();
  const lang = profile.uiLang;
  const [phase, setPhase] = useState<Phase>('idle');
  const [topic, setTopic] = useState<LiveTopic>('part1');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [interim, setInterim] = useState('');
  const [err, setErr] = useState('');

  const running = useRef(false);
  const phaseRef = useRef<Phase>('idle');
  const hist = useRef<Msg[]>([]);
  const speaker = useRef<SpeechQueue | null>(null);
  const abort = useRef<AbortController | null>(null);
  const captured = useRef('');
  const scroller = useRef<ScrollViewInstance>(null);

  const go = (p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  };

  // ---- orb animation
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    pulse.stopAnimation();
    pulse.setValue(0);
    if (phase === 'idle') return;
    const dur = phase === 'listening' ? 1400 : phase === 'speaking' ? 700 : 1000;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: dur, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: dur, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [phase, pulse]);
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, phase === 'speaking' ? 1.22 : 1.1] });
  const ring = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] });
  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] });

  const colors: [string, string] =
    phase === 'listening' ? [C.ok, C.acc] : phase === 'thinking' ? [C.warn, C.acc2] : phase === 'speaking' ? [C.acc, C.acc2] : ['#3A4577', '#2A2F63'];

  // ---- listening
  const listen = useCallback(() => {
    if (!running.current) return;
    captured.current = '';
    setInterim('');
    go('listening');
    try {
      ExpoSpeechRecognitionModule.start({
        lang: 'en-US',
        interimResults: true,
        continuous: false,
        androidIntentOptions: { EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS: 1800 },
      });
    } catch (e: any) {
      setErr(String(e?.message ?? e));
    }
  }, []);

  // ---- teacher turn: stream LLM -> speak sentence by sentence
  const respond = useCallback(
    async (userText: string, hidden = false) => {
      if (!active) {
        onNeedKey();
        return;
      }
      go('thinking');
      if (!hidden) setTurns((p) => [...p, { who: 'me', text: userText }]);
      hist.current.push({ role: 'user', content: userText });

      const q = new SpeechQueue(tts);
      speaker.current = q;
      q.onSpeakingChange = (s) => {
        if (s && phaseRef.current === 'thinking') go('speaking');
      };
      const split = new SentenceSplitter();
      const ctl = new AbortController();
      abort.current = ctl;

      setTurns((p) => [...p, { who: 'teacher', text: '' }]);
      try {
        const full = await chatStream(
          active,
          [{ role: 'system', content: livePrompt(profile, topic) }, ...hist.current.slice(-20)],
          (d, all) => {
            setTurns((p) => {
              const copy = p.slice();
              copy[copy.length - 1] = { who: 'teacher', text: all };
              return copy;
            });
            split.push(d).forEach((s) => q.push(s));
          },
          { signal: ctl.signal, maxTokens: 400, temperature: 0.8 },
        );
        const rest = split.rest();
        if (rest.trim()) q.push(rest);
        hist.current.push({ role: 'assistant', content: full });
        await q.idle();
      } catch (e: any) {
        if (e?.name !== 'AbortError') {
          setErr(`${t(lang, 'error')}: ${e?.message ?? e}`);
          hist.current.pop();
        }
      }
      if (running.current && !ctl.signal.aborted) listen();
    },
    [active, lang, listen, onNeedKey, profile, topic, tts],
  );

  // ---- recognition events
  useSpeechRecognitionEvent('result', (e) => {
    const tr = e.results[0]?.transcript ?? '';
    if (phaseRef.current !== 'listening') return;
    setInterim(tr);
    if (e.isFinal) captured.current = tr;
    else captured.current = tr;
  });
  useSpeechRecognitionEvent('end', () => {
    if (!running.current || phaseRef.current !== 'listening') return;
    const said = captured.current.trim();
    captured.current = '';
    setInterim('');
    if (said.length > 1) void respond(said);
    else setTimeout(listen, 250);
  });
  useSpeechRecognitionEvent('error', (e) => {
    if (!running.current || phaseRef.current !== 'listening') return;
    if (e.error === 'no-speech' || e.error === 'speech-timeout' || e.error === 'client' || e.error === 'busy') {
      setTimeout(listen, 400);
      return;
    }
    if (e.error === 'aborted') return;
    setErr(`${e.error}: ${e.message}`);
    stop();
  });

  const start = async () => {
    if (!active) {
      onNeedKey();
      return;
    }
    const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!perm.granted) {
      setErr(t(lang, 'micDenied'));
      return;
    }
    setErr('');
    setTurns([]);
    hist.current = [];
    running.current = true;
    void respond('Please start now with a short friendly greeting and your first question.', true);
  };

  const stop = useCallback(() => {
    running.current = false;
    abort.current?.abort();
    speaker.current?.stop();
    try {
      ExpoSpeechRecognitionModule.abort();
    } catch {
      /* ignore */
    }
    setInterim('');
    go('idle');
  }, []);

  const interrupt = () => {
    abort.current?.abort();
    speaker.current?.stop();
    if (running.current) setTimeout(listen, 150);
  };

  const finish = () => {
    abort.current?.abort();
    speaker.current?.stop();
    try {
      ExpoSpeechRecognitionModule.abort();
    } catch {
      /* ignore */
    }
    running.current = true;
    void respond('Finish now. Please give me my spoken feedback and estimated band.');
  };

  useEffect(() => () => stop(), [stop]);
  useEffect(() => {
    const id = setTimeout(() => scroller.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(id);
  }, [turns, interim]);

  const label = phase === 'idle' ? t(lang, 'tapToStart') : phase === 'listening' ? t(lang, 'listening') : phase === 'thinking' ? t(lang, 'thinking') : t(lang, 'speaking');

  return (
    <Screen>
      <View style={{ paddingTop: 14 }}>
        <H1>{t(lang, 'liveTitle')}</H1>
        <Muted style={{ marginTop: 4 }}>{t(lang, 'liveSub')}</Muted>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginTop: 14 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {LIVE_TOPICS.map((tp) => (
            <Chip key={tp} label={TOPIC_LABEL[tp]} active={topic === tp} onPress={() => phase === 'idle' && setTopic(tp)} />
          ))}
        </View>
      </ScrollView>

      <View style={{ alignItems: 'center', justifyContent: 'center', height: 230 }}>
        <Animated.View
          style={{ position: 'absolute', width: 150, height: 150, borderRadius: 75, borderWidth: 2, borderColor: colors[0], opacity: ring, transform: [{ scale: ringScale }] }}
        />
        <Pressable onPress={phase === 'idle' ? start : stop}>
          <Animated.View style={{ transform: [{ scale }] }}>
            <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 140, height: 140, borderRadius: 70, alignItems: 'center', justifyContent: 'center', shadowColor: colors[0], shadowOpacity: 0.7, shadowRadius: 30, elevation: 12 }}>
              <Text style={{ fontSize: 48 }}>{phase === 'idle' ? '🎙' : phase === 'listening' ? '👂' : phase === 'thinking' ? '💭' : '🗣'}</Text>
            </LinearGradient>
          </Animated.View>
        </Pressable>
        <Text style={{ color: C.text, fontWeight: '700', marginTop: 14 }}>{label}</Text>
      </View>

      <Glass style={{ flex: 1, padding: 12, marginBottom: 10 }}>
        <ScrollView ref={scroller} showsVerticalScrollIndicator={false}>
          {turns.length === 0 && !interim ? <Muted>{active ? '…' : t(lang, 'noKeyBody')}</Muted> : null}
          {turns.map((tn, i) => (
            <View key={i} style={{ marginBottom: 10, alignItems: tn.who === 'me' ? 'flex-end' : 'flex-start' }}>
              <Text style={{ color: tn.who === 'me' ? C.acc : C.ok, fontSize: 11, fontWeight: '700', marginBottom: 2 }}>{tn.who === 'me' ? (profile.name || 'You') : 'Teacher'}</Text>
              <Text style={{ color: C.text, fontSize: 15, lineHeight: 21 }}>{tn.text || '…'}</Text>
            </View>
          ))}
          {interim ? <Text style={{ color: C.muted, fontSize: 15, textAlign: 'right', fontStyle: 'italic' }}>{interim}</Text> : null}
        </ScrollView>
      </Glass>

      {err ? <Text style={{ color: C.bad, fontSize: 12, marginBottom: 6 }}>{err}</Text> : null}

      {phase !== 'idle' ? (
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          <Button variant="ghost" title={t(lang, 'interrupt')} onPress={interrupt} style={{ flex: 1 }} />
          <Button title={t(lang, 'endFeedback')} onPress={finish} style={{ flex: 1.4 }} />
          <Button variant="danger" title={t(lang, 'stop')} onPress={stop} style={{ flex: 0.8 }} />
        </View>
      ) : (
        <View style={{ marginBottom: 12 }}>
          <Button title={t(lang, 'tapToStart')} onPress={start} />
        </View>
      )}
    </Screen>
  );
}
