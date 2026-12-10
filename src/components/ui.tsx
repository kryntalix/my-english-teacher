import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, R } from '../lib/theme';

/** Warm charcoal canvas with restrained orange ambient lighting. */
export function Screen({ children, pad = true }: { children: React.ReactNode; pad?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg1 }}>
      <LinearGradient colors={[C.bg1, C.bg2, C.bg3]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['rgba(255,109,41,0.48)', 'rgba(255,109,41,0)']} style={[styles.orb, { width: 340, height: 340, top: -150, left: -150 }]} />
      <LinearGradient colors={['rgba(69,48,39,0.72)', 'rgba(69,48,39,0)']} style={[styles.orb, { width: 360, height: 360, bottom: -170, right: -150 }]} />
      <LinearGradient colors={['rgba(255,109,41,0.16)', 'rgba(255,109,41,0)']} style={[styles.orb, { width: 250, height: 250, top: '42%', right: -130 }]} />
      <View style={{ flex: 1, paddingTop: insets.top, paddingHorizontal: pad ? 16 : 0 }}>{children}</View>
    </View>
  );
}

/** Wraps a screen's content in Screen, unless embedded inside another screen. */
export function Wrap({ children, embedded }: { children: React.ReactNode; embedded?: boolean }) {
  if (embedded) return <View style={{ flex: 1 }}>{children}</View>;
  return <Screen>{children}</Screen>;
}

export function Glass({ children, style, strong, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; strong?: boolean; onPress?: () => void }) {
  const s = [styles.glass, strong && { backgroundColor: C.glassStrong }, style];
  if (onPress) return <Pressable onPress={onPress} style={({ pressed }) => [...s, pressed && { opacity: 0.8, transform: [{ scale: 0.985 }] }]}>{children}</Pressable>;
  return <View style={s}>{children}</View>;
}
export function H1({ children }: { children: React.ReactNode }) {
  return <Text style={{ color: C.text, fontSize: 27, fontWeight: '800', letterSpacing: -0.5 }}>{children}</Text>;
}
export function H2({ children }: { children: React.ReactNode }) {
  return <Text style={{ color: C.text, fontSize: 17, fontWeight: '700', letterSpacing: -0.2 }}>{children}</Text>;
}
export function Muted({ children, style }: { children: React.ReactNode; style?: StyleProp<any> }) {
  return <Text style={[{ color: C.muted, fontSize: 13, lineHeight: 19 }, style]}>{children}</Text>;
}
export function Button({ title, onPress, loading, disabled, variant = 'primary', style }: { title: string; onPress: () => void; loading?: boolean; disabled?: boolean; variant?: 'primary' | 'ghost' | 'danger'; style?: StyleProp<ViewStyle> }) {
  const off = disabled || loading;
  if (variant === 'primary') return (
    <Pressable onPress={onPress} disabled={off} style={({ pressed }) => [{ opacity: off ? 0.5 : pressed ? 0.85 : 1 }, style]}>
      <LinearGradient colors={[C.acc, C.acc2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.btn}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{title}</Text>}
      </LinearGradient>
    </Pressable>
  );
  return (
    <Pressable onPress={onPress} disabled={off} style={({ pressed }) => [styles.btn, { backgroundColor: C.glass, borderWidth: 1, borderColor: variant === 'danger' ? C.bad : C.border, opacity: off ? 0.5 : pressed ? 0.8 : 1 }, style]}>
      {loading ? <ActivityIndicator color="#fff" /> : <Text style={[styles.btnText, variant === 'danger' && { color: C.bad }]}>{title}</Text>}
    </Pressable>
  );
}
export function Chip({ label, active, onPress, style }: { label: string; active?: boolean; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.chip, active && { backgroundColor: 'rgba(255,109,41,0.22)', borderColor: 'rgba(255,162,112,0.75)' }, pressed && { opacity: 0.8 }, style]}>
      <Text style={{ color: active ? '#FFFFFF' : C.muted, fontSize: 13, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}
export function Field(props: TextInputProps & { label?: string }) {
  const { label, style, ...rest } = props;
  return (
    <View style={{ marginTop: 12 }}>
      {label ? <Text style={{ color: C.muted, fontSize: 12, marginBottom: 6 }}>{label}</Text> : null}
      <TextInput placeholderTextColor="rgba(186,186,186,0.55)" autoCapitalize="none" autoCorrect={false} {...rest} style={[styles.input, style]} />
    </View>
  );
}
const styles = StyleSheet.create({
  orb: { position: 'absolute', borderRadius: 999 },
  glass: { backgroundColor: C.glass, borderWidth: 1, borderColor: C.border, borderRadius: R.lg, padding: 16, shadowColor: '#000', shadowOpacity: 0.28, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 4 },
  btn: { paddingVertical: 14, paddingHorizontal: 18, borderRadius: R.md, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: C.border, backgroundColor: C.glass },
  input: { backgroundColor: 'rgba(255,255,255,0.055)', borderWidth: 1, borderColor: C.border, borderRadius: R.md, paddingHorizontal: 14, paddingVertical: 12, color: C.text, fontSize: 14 },
});
