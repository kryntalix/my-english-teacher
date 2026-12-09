import { LinearGradient } from 'expo-linear-gradient';
import { AudioModule, setAudioModeAsync, useAudioStream } from 'expo-audio';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, ScrollViewInstance, Text, View } from 'react-native';
import { Button, Chip, Glass, H1, Muted, Screen } from '../components/ui';
import { t } from '../lib/i18n';
import { chatStream, Msg } from '../lib/llm';
import { LIVE_TOPICS, LiveTopic, livePrompt } from '../lib/prompts';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { transcribeWithWhisper } from '../lib/stt';
import { SentenceSplitter, SpeechQueue } from '../lib/tts';

type Phase = 'idle' | 'listening' | 'thinking' | 'speaking';
interface Turn { who: 'me' | 'teacher'; text: string }

const TOPIC_LABEL: Record<LiveTopic, string> = {
  part1: 'Part 1', part2: 'Part 2', part3: 'Part 3', free: 'Free chat', interview: 'Interview',
};

const RECORD_LIMIT_MS = 18000;
const SILENCE_AFTER_SPEECH_MS = 1350;
const NO_SPEECH_TIMEOUT_MS = 8500;

export default function Live({ onNeedKey }: { onNeedKey: () => void }) {
  const { profile, active, providers, tts } = useStore();
  const lang = profile.uiLang;
  const nvidiaKey = tts.nvidiaKey || providers.find((p) => p.presetId === 'nvidia')?.apiKey || '';
  const voiceConfig = {
    ...tts,
    engine: 'nvidia' as const,
    nvidiaKey,
    nvidiaVoice: 'Magpie-Multilingual.EN-US.Aria',
  };
  const lastAudioLevel = useRef(0);
  const onAudioBuffer = useCallback((buffer: { data: ArrayBuffer }) => {
    const samples = new Int16Array(buffer.data);
    let sum = 0;
    for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
    lastAudioLevel.current = samples.length ? Math.sqrt(sum / samples.length) : 0;
  }, []);
  const { stream } = useAudioStream({ channels: 1, encoding: 'int16', sampleRate: 16000, onBuffer: onAudioBuffer });

  const [phase, setPhase] = useState<Phase>('idle');
  const [topic, setTopic] = useState<LiveTopic>('part1');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [interim, setInterim] = useState('');
  const [err, setErr] = useState('');
  const [voiceStatus, setVoiceStatus] = useState('Whisper STT · Magpie Aria TTS');

  const running = useRef(false);
  const phaseRef = useRef<Phase>('idle');
  const hist = useRef<Msg[]>([]);
  const speaker = useRef<SpeechQueue | null>(null);
  const llmAbort = useRef<AbortController | null>(null);
  const sttAbort = useRef<AbortController | null>(null);
  const scroller = useRef<ScrollViewInstance>(null);
  const monitor = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordingStartedAt = useRef(0);
  const audioFileUri = useRef<string | null>(null);
  const lastVoiceAt = useRef(0);
  const heardVoice = useRef(false);
  const processing = useRef(false);
  const listenRef = useRef<() => void>(() => {});
  const captureRef = useRef<(emptyClip?: boolean) => Promise<void>>(async () => {});
  const respondRef = useRef<(userText: string, hidden?: boolean) => Promise<void>>(async () => {});

  const go = (p: Phase) => { phaseRef.current = p; setPhase(p); };
  const clearMonitor = () => {
    if (monitor.current) clearInterval(monitor.current);
    monitor.current = null;
  };

  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    pulse.stopAnimation();
    pulse.setValue(0);
    if (phase === 'idle') return;
    const duration = phase === 'listening' ? 1300 : phase === 'speaking' ? 650 : 950;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [phase, pulse]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, phase === 'speaking' ? 1.2 : 1.1] });
  const ring = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.48, 0] });
  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.65] });
  const colors: [string, string] = phase === 'listening'
    ? [C.ok, C.acc]
    : phase === 'thinking' ? [C.warn, C.acc2]
    : phase === 'speaking' ? [C.acc, C.acc2]
    : [C.bg3, C.bg2];

  const listen = useCallback(async () => {
    if (!running.current || processing.current) return;
    if (!nvidiaKey) {
      setErr('NVIDIA API key topilmadi. Settings → AI Configuration bo‘limida NVIDIA key saqlang.');
      go('idle');
      running.current = false;
      return;
    }
    try {
      clearMonitor();
      setInterim('');
      heardVoice.current = false;
      lastVoiceAt.current = 0;
      recordingStartedAt.current = Date.now();
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await stream.start();
      const recording = await stream.startFileRecordingAsync({ format: 'wav' });
      audioFileUri.current = recording.uri;
      go('listening');
      setVoiceStatus('Listening · Whisper Large-v3');
      monitor.current = setInterval(() => {
        if (!running.current || processing.current) return;
        const now = Date.now();
        const level = lastAudioLevel.current;
        if (level > 420) {
          heardVoice.current = true;
          lastVoiceAt.current = now;
          setInterim('Listening…');
        }
        const elapsed = now - recordingStartedAt.current;
        const silenceAfterSpeech = heardVoice.current && now - lastVoiceAt.current >= SILENCE_AFTER_SPEECH_MS;
        const noSpeechTimeout = !heardVoice.current && elapsed >= NO_SPEECH_TIMEOUT_MS;
        if (silenceAfterSpeech || noSpeechTimeout || elapsed >= RECORD_LIMIT_MS) {
          void captureRef.current(!heardVoice.current);
        }
      }, 300);
    } catch (e: any) {
      clearMonitor();
      if (stream.isStreaming) stream.stop();
      setErr(`Microphone error: ${e?.message ?? e}`);
      go('idle');
      running.current = false;
    }
  }, [nvidiaKey, stream]);

  const captureAndTranscribe = useCallback(async (emptyClip = false) => {
    if (processing.current) return;
    processing.current = true;
    clearMonitor();
    try {
      let uri = audioFileUri.current;
      if (stream.isStreaming) {
        try {
          const result = await stream.stopFileRecordingAsync();
          uri = result.uri || uri;
        } finally {
          stream.stop();
        }
      }
      audioFileUri.current = null;
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
      if (emptyClip || !uri) {
        setInterim('');
        processing.current = false;
        if (running.current) void listenRef.current();
        return;
      }
      go('thinking');
      setVoiceStatus('Transcribing · Whisper Large-v3');
      setInterim('Converting speech to text…');
      const controller = new AbortController();
      sttAbort.current = controller;
      const transcript = await transcribeWithWhisper(uri, nvidiaKey, 'multi', controller.signal);
      setInterim('');
      processing.current = false;
      if (running.current && transcript.trim()) await respondRef.current(transcript.trim());
      else if (running.current) void listenRef.current();
    } catch (e: any) {
      processing.current = false;
      if (e?.name !== 'AbortError') {
        setErr(`Whisper STT: ${e?.message ?? e}`);
        setInterim('');
        if (running.current) void listenRef.current();
      }
    }
  }, [nvidiaKey, stream]);

  const respond = useCallback(async (userText: string, hidden = false) => {
    if (!active) {
      running.current = false;
      go('idle');
      onNeedKey();
      return;
    }
    go('thinking');
    setVoiceStatus('AI is thinking…');
    if (!hidden) setTurns((prev) => [...prev, { who: 'me', text: userText }]);
    hist.current.push({ role: 'user', content: userText });

    const queue = new SpeechQueue(voiceConfig);
    speaker.current = queue;
    queue.onSpeakingChange = (speaking) => {
      if (speaking && phaseRef.current === 'thinking') {
        go('speaking');
        setVoiceStatus('Speaking · Magpie Aria');
      }
    };
    queue.onError = (message) => setErr(`Magpie TTS fallback: ${message}`);
    const splitter = new SentenceSplitter();
    const controller = new AbortController();
    llmAbort.current = controller;
    setTurns((prev) => [...prev, { who: 'teacher', text: '' }]);

    try {
      const full = await chatStream(
        active,
        [{ role: 'system', content: livePrompt(profile, topic) }, ...hist.current.slice(-20)],
        (delta, all) => {
          setTurns((prev) => {
            const next = prev.slice();
            next[next.length - 1] = { who: 'teacher', text: all };
            return next;
          });
          splitter.push(delta).forEach((sentence) => queue.push(sentence));
        },
        { signal: controller.signal, maxTokens: 400, temperature: 0.8 },
      );
      const remainder = splitter.rest();
      if (remainder.trim()) queue.push(remainder);
      hist.current.push({ role: 'assistant', content: full });
      await queue.idle();
    } catch (e: any) {
      if (e?.name !== 'AbortError') {
        setErr(`AI response: ${e?.message ?? e}`);
        hist.current.pop();
      }
    }
    if (running.current && !controller.signal.aborted) {
      processing.current = false;
      void listenRef.current();
    }
  }, [active, onNeedKey, profile, topic, voiceConfig]);

  listenRef.current = () => { void listen(); };
  captureRef.current = captureAndTranscribe;
  respondRef.current = respond;

  const start = async () => {
    if (!active) { onNeedKey(); return; }
    if (!nvidiaKey) {
      setErr('NVIDIA API key topilmadi. Settings → AI Configuration bo‘limida NVIDIA provider API key kiriting.');
      return;
    }
    const permission = await AudioModule.requestRecordingPermissionsAsync();
    if (!permission.granted) {
      setErr(t(lang, 'micDenied'));
      return;
    }
    setErr('');
    setTurns([]);
    setInterim('');
    hist.current = [];
    running.current = true;
    processing.current = false;
    void respond('Please start now with a short friendly greeting and your first question.', true);
  };

  const stop = useCallback(() => {
    running.current = false;
    processing.current = false;
    clearMonitor();
    llmAbort.current?.abort();
    sttAbort.current?.abort();
    speaker.current?.stop();
    if (stream.isStreaming) stream.stop();
    audioFileUri.current = null;
    void setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).catch(() => {});
    setInterim('');
    setVoiceStatus('Whisper STT · Magpie Aria TTS');
    go('idle');
  }, [stream]);

  const interrupt = () => {
    llmAbort.current?.abort();
    sttAbort.current?.abort();
    speaker.current?.stop();
    processing.current = false;
    if (stream.isStreaming) stream.stop();
    audioFileUri.current = null;
    if (running.current) setTimeout(() => listenRef.current(), 180);
  };

  const finish = () => {
    clearMonitor();
    if (stream.isStreaming) stream.stop();
    sttAbort.current?.abort();
    speaker.current?.stop();
    llmAbort.current?.abort();
    processing.current = false;
    running.current = true;
    void respond('Finish now. Please give me my spoken feedback and estimated band.');
  };

  useEffect(() => () => {
    running.current = false;
    clearMonitor();
    llmAbort.current?.abort();
    sttAbort.current?.abort();
    speaker.current?.stop();
    if (stream.isStreaming) stream.stop();
    audioFileUri.current = null;
  }, [stream]);

  useEffect(() => {
    const id = setTimeout(() => scroller.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(id);
  }, [turns, interim]);

  const label = phase === 'idle' ? t(lang, 'tapToStart')
    : phase === 'listening' ? 'Listening…'
    : phase === 'thinking' ? t(lang, 'thinking')
    : t(lang, 'speaking');

  return (
    <Screen>
      <View style={{ paddingTop: 14 }}>
        <H1>{t(lang, 'liveTitle')}</H1>
        <Muted style={{ marginTop: 4 }}>Speak naturally. Whisper transcribes you; your AI teacher replies in text and Aria voice.</Muted>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginTop: 14 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {LIVE_TOPICS.map((item) => (
            <Chip key={item} label={TOPIC_LABEL[item]} active={topic === item} onPress={() => phase === 'idle' && setTopic(item)} />
          ))}
        </View>
      </ScrollView>

      <View style={{ alignItems: 'center', justifyContent: 'center', height: 220 }}>
        <Animated.View style={{ position: 'absolute', width: 150, height: 150, borderRadius: 75, borderWidth: 2, borderColor: colors[0], opacity: ring, transform: [{ scale: ringScale }] }} />
        <Pressable onPress={phase === 'idle' ? start : stop}>
          <Animated.View style={{ transform: [{ scale }] }}>
            <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 140, height: 140, borderRadius: 70, alignItems: 'center', justifyContent: 'center', shadowColor: C.acc, shadowOpacity: 0.55, shadowRadius: 28, elevation: 12 }}>
              <Text style={{ fontSize: 48 }}>{phase === 'idle' ? '🎙' : phase === 'listening' ? '👂' : phase === 'thinking' ? '💭' : '🗣'}</Text>
            </LinearGradient>
          </Animated.View>
        </Pressable>
        <Text style={{ color: C.text, fontWeight: '700', marginTop: 14 }}>{label}</Text>
        <Text style={{ color: C.muted, fontSize: 11, marginTop: 4 }}>{voiceStatus}</Text>
      </View>

      <Glass style={{ flex: 1, padding: 12, marginBottom: 10 }}>
        <ScrollView ref={scroller} showsVerticalScrollIndicator={false}>
          {turns.length === 0 && !interim ? <Muted>{active ? 'Your live conversation will appear here.' : t(lang, 'noKeyBody')}</Muted> : null}
          {turns.map((turn, index) => (
            <View key={index} style={{ marginBottom: 10, alignItems: turn.who === 'me' ? 'flex-end' : 'flex-start' }}>
              <Text style={{ color: turn.who === 'me' ? C.acc : C.ok, fontSize: 11, fontWeight: '700', marginBottom: 2 }}>{turn.who === 'me' ? (profile.name || 'You') : 'AI Teacher · Aria'}</Text>
              <Text style={{ color: C.text, fontSize: 15, lineHeight: 21 }}>{turn.text || '…'}</Text>
            </View>
          ))}
          {interim ? <Text style={{ color: C.muted, fontSize: 14, textAlign: 'right', fontStyle: 'italic' }}>{interim}</Text> : null}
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
