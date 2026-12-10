import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';

export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking';

/** A soft color blob made of concentric low-alpha circles (no radial gradient dependency). */
function Blob({ d, rgb, alpha = 0.16, style }: { d: number; rgb: string; alpha?: number; style?: any }) {
  const n = 7;
  return (
    <View style={[{ position: 'absolute', width: d, height: d, alignItems: 'center', justifyContent: 'center' }, style]}>
      {Array.from({ length: n }).map((_, i) => {
        const s = d * (1 - i / n);
        return <View key={i} style={{ position: 'absolute', width: s, height: s, borderRadius: s / 2, backgroundColor: `rgba(${rgb},${alpha})` }} />;
      })}
    </View>
  );
}

const loopSpin = (v: Animated.Value, ms: number) => {
  v.setValue(0);
  const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: true }));
  a.start();
  return a;
};

/**
 * Round, glowing voice orb. Colors swirl continuously and react to loudness:
 * mic level while listening, a simulated voice envelope while the teacher speaks.
 */
export default function VoiceOrb({
  size = 168,
  state,
  getLevel,
  onPress,
}: {
  size?: number;
  state: OrbState;
  getLevel?: () => number; // 0..1
  onPress?: () => void;
}) {
  const spinA = useRef(new Animated.Value(0)).current;
  const spinB = useRef(new Animated.Value(0)).current;
  const spinC = useRef(new Animated.Value(0)).current;
  const level = useRef(new Animated.Value(0.08)).current;
  const breathe = useRef(new Animated.Value(0)).current;
  const active = state !== 'idle';

  useEffect(() => {
    const k = active ? (state === 'speaking' ? 0.55 : state === 'thinking' ? 0.8 : 1) : 2.4;
    const loops = [loopSpin(spinA, 9000 * k), loopSpin(spinB, 13000 * k), loopSpin(spinC, 7000 * k)];
    return () => loops.forEach((l) => l.stop());
  }, [state, active, spinA, spinB, spinC]);

  useEffect(() => {
    const b = Animated.loop(Animated.sequence([
      Animated.timing(breathe, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(breathe, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    b.start();
    return () => b.stop();
  }, [breathe]);

  useEffect(() => {
    if (!active) {
      Animated.timing(level, { toValue: 0.08, duration: 300, useNativeDriver: true }).start();
      return;
    }
    const id = setInterval(() => {
      let target = 0.2;
      if (state === 'listening') target = Math.min(1, 0.12 + (getLevel ? getLevel() : 0) * 0.95);
      else if (state === 'speaking') target = 0.3 + Math.random() * 0.7;
      else if (state === 'thinking') target = 0.3 + Math.sin(Date.now() / 260) * 0.15;
      Animated.timing(level, { toValue: target, duration: 100, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    }, 90);
    return () => clearInterval(id);
  }, [state, active, getLevel, level]);

  const rot = (v: Animated.Value, rev = false) => v.interpolate({ inputRange: [0, 1], outputRange: rev ? ['360deg', '0deg'] : ['0deg', '360deg'] });
  const orbScale = Animated.multiply(
    breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] }),
    level.interpolate({ inputRange: [0, 1], outputRange: [1, 1.13] }),
  );
  const blobScale = level.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1.28] });
  const blobOpacity = level.interpolate({ inputRange: [0, 1], outputRange: [0.62, 1] });
  const ring1Scale = level.interpolate({ inputRange: [0, 1], outputRange: [1.02, 1.42] });
  const ring1Opacity = level.interpolate({ inputRange: [0, 1], outputRange: [0.08, 0.38] });
  const ring2Scale = level.interpolate({ inputRange: [0, 1], outputRange: [1.02, 1.7] });
  const ring2Opacity = level.interpolate({ inputRange: [0, 1], outputRange: [0.04, 0.2] });
  const S = size;
  const full = { position: 'absolute' as const, width: S, height: S, left: 0, top: 0 };
  const orbBody = (
    <View style={{ width: S, height: S, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ position: 'absolute', width: S, height: S, borderRadius: S / 2, borderWidth: Math.max(1, S / 80), borderColor: '#FF6D29', opacity: ring2Opacity, transform: [{ scale: ring2Scale }] }} />
      <Animated.View style={{ position: 'absolute', width: S, height: S, borderRadius: S / 2, borderWidth: Math.max(1, S / 60), borderColor: '#FFA270', opacity: ring1Opacity, transform: [{ scale: ring1Scale }] }} />
      <Animated.View
        style={{
          width: S, height: S, borderRadius: S / 2, overflow: 'hidden', backgroundColor: '#1D1411',
          borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)',
          shadowColor: '#FF6D29', shadowOpacity: 0.65, shadowRadius: S / 5, shadowOffset: { width: 0, height: 0 }, elevation: 14,
          transform: [{ scale: orbScale }],
        }}
      >
        <Animated.View style={[full, { opacity: blobOpacity, transform: [{ rotate: rot(spinA) }, { scale: blobScale }] }]}>
          <Blob d={S * 0.95} rgb="255,109,41" alpha={0.2} style={{ left: -S * 0.08, top: -S * 0.2 }} />
        </Animated.View>
        <Animated.View style={[full, { opacity: blobOpacity, transform: [{ rotate: rot(spinB, true) }, { scale: blobScale }] }]}>
          <Blob d={S * 0.75} rgb="255,162,112" alpha={0.17} style={{ right: -S * 0.12, bottom: -S * 0.1 }} />
        </Animated.View>
        <Animated.View style={[full, { transform: [{ rotate: rot(spinC) }] }]}>
          <Blob d={S * 0.8} rgb="69,48,39" alpha={0.3} style={{ left: -S * 0.15, bottom: -S * 0.2 }} />
        </Animated.View>
        <Animated.View style={[full, { opacity: blobOpacity, transform: [{ rotate: rot(spinC, true) }, { scale: blobScale }] }]}>
          <Blob d={S * 0.42} rgb="255,255,255" alpha={0.1} style={{ left: S * 0.46, top: S * 0.08 }} />
        </Animated.View>
        <LinearGradient
          colors={['rgba(255,255,255,0.34)', 'rgba(255,255,255,0)']}
          style={{ position: 'absolute', left: S * 0.12, right: S * 0.12, top: S * 0.04, height: S * 0.4, borderRadius: S }}
        />
      </Animated.View>
    </View>
  );
  if (!onPress) return orbBody;
  return <Pressable onPress={onPress} hitSlop={12}>{orbBody}</Pressable>;
}
