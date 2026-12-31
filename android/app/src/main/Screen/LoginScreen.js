import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet, Alert,
  KeyboardAvoidingView, ScrollView, Platform, StatusBar,
} from 'react-native';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from '@react-native-firebase/auth';
import { saveLocation } from '../components/location';
import DetailsScreen from './DetailsScreen';

const colors = {
  ultramarine: '#2F2BD6',
  ring: '#4A47E8',
  marigold: '#FFC434',
  ink: '#17154A',
  mist: '#F1F1FC',
  slate: '#77759C',
  white: '#FFFFFF',
};

export default function LoginScreen({ user }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [focused, setFocused] = useState(null);
  const [busy, setBusy] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
    

  const run = async (action, errorTitle, successMessage) => {
    if (busy) return;
    setBusy(true);
    try {
      await action();
      if (successMessage) Alert.alert('Success', successMessage);
    } catch (error) {
      Alert.alert(errorTitle, error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSignIn = () =>
    run(
      () => signInWithEmailAndPassword(getAuth(), email.trim(), password),
      'Login Error',
      'Logged in!',
    );

  const handleSignUp = () =>
    run(
      () => createUserWithEmailAndPassword(getAuth(), email.trim(), password),
      'Sign Up Error',
      'Account created!',
    );

  const handleReset = () =>
    run(
      () => sendPasswordResetEmail(getAuth(), email.trim()),
      'Reset Error',
      'If that account exists, a reset email is on its way.',
    );

  const handleSaveLocation = () =>
    run(() => saveLocation(user), 'Location Error', 'Location saved!');

  if (user && showDetails) {
    return <DetailsScreen user={user} onBack={() => setShowDetails(false)} />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.ultramarine} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        overScrollMode="never"
      >
        <View style={styles.hero}>
          <View style={[styles.ring, styles.ringOuter]} />
          <View style={[styles.ring, styles.ringInner]} />
          <View style={styles.dot} />
          <Text style={styles.title}>{user ? 'You’re\nsigned in' : 'Welcome\nback'}</Text>
        </View>

        <View style={styles.sheet}>
          {user ? (
            <>
              <Text style={styles.welcome}>Welcome, {user.email}!</Text>
              <LocationButton onPress={handleSaveLocation} busy={busy} />
              <AppButton title="View details" onPress={() => setShowDetails(true)} secondary />
            </>
          ) : (
            <>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={[styles.input, focused === 'email' && styles.inputFocused]}
                placeholder="Email"
                placeholderTextColor={colors.slate}
                selectionColor={colors.ultramarine}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
                onFocus={() => setFocused('email')}
                onBlur={() => setFocused(null)}
              />

              <Text style={styles.label}>Password</Text>
              <TextInput
                style={[styles.input, focused === 'password' && styles.inputFocused]}
                placeholder="Password"
                placeholderTextColor={colors.slate}
                selectionColor={colors.ultramarine}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocused('password')}
                onBlur={() => setFocused(null)}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.link}>{showPassword ? 'Hide password' : 'Show password'}</Text>
              </Pressable>
              <AppButton title="Log In" onPress={handleSignIn} />
              <AppButton title="Sign Up" onPress={handleSignUp} secondary />
              <Pressable onPress={handleReset} disabled={busy}>
                <Text style={[styles.link, styles.linkCenter]}>Forgot password?</Text>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function AppButton({ title, onPress, secondary }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.buttonSecondary,
        pressed && styles.buttonPressed,
      ]}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

function LocationButton({ onPress, busy }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={busy}
      style={({ pressed }) => [styles.locate, pressed && styles.locatePressed]}
    >
      <View style={styles.radarOuter}>
        <View style={styles.radarInner}>
          <View style={styles.pinCircle}>
            <View style={styles.pin}>
              <View style={styles.pinHole} />
            </View>
          </View>
        </View>
      </View>
      <Text style={styles.locateTitle}>Where are you?</Text>
      <Text style={styles.locateHint}>Save the spot you’re at right now</Text>
      <View style={styles.locatePill}>
        <Text style={styles.locatePillText}>
          {busy ? 'Please wait…' : 'Save my location'}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ultramarine },
  scroll: { flexGrow: 1 },
  hero: {
    flexGrow: 1, minHeight: 260, justifyContent: 'flex-end',
    paddingHorizontal: 28, paddingBottom: 32, overflow: 'hidden',
  },
  ring: { position: 'absolute', borderColor: colors.ring },
  ringOuter: { width: 360, height: 360, borderRadius: 180, borderWidth: 44, top: -120, right: -130 },
  ringInner: { width: 180, height: 180, borderRadius: 90, borderWidth: 26, top: -30, right: -40 },
  dot: {
    position: 'absolute', width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.marigold, top: 42, right: 32,
  },
  title: { fontSize: 46, lineHeight: 50, fontWeight: '900', letterSpacing: -1.5, color: colors.white },
  sheet: {
    backgroundColor: colors.white, borderTopLeftRadius: 36, borderTopRightRadius: 36,
    paddingHorizontal: 28, paddingTop: 36, paddingBottom: 44,
  },
  welcome: { fontSize: 18, fontWeight: '700', color: colors.ink, marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '700', color: colors.ink, marginBottom: 8 },
  input: {
    backgroundColor: colors.mist, borderWidth: 2, borderColor: colors.mist, borderRadius: 16,
    paddingHorizontal: 18, paddingVertical: 15, marginBottom: 20, fontSize: 16, color: colors.ink,
  },
  inputFocused: { backgroundColor: colors.white, borderColor: colors.ultramarine },
  link: {
    color: colors.ultramarine, fontWeight: '700', alignSelf: 'flex-end',
    paddingVertical: 8, marginBottom: 8,
  },
  linkCenter: { alignSelf: 'center', marginTop: 14 },
  button: {
    marginTop: 8, backgroundColor: colors.marigold, borderRadius: 30, paddingVertical: 17,
    alignItems: 'center', borderBottomWidth: 5, borderBottomColor: colors.ink,
  },
  buttonSecondary: { backgroundColor: colors.mist, marginTop: 14 },
  buttonPressed: { borderBottomWidth: 1, transform: [{ translateY: 4 }] },
  buttonText: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  locate: {
    alignItems: 'center', backgroundColor: colors.marigold, borderRadius: 28,
    paddingVertical: 24, paddingHorizontal: 20,
  },
  locatePressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  radarOuter: {
    width: 128, height: 128, borderRadius: 64, backgroundColor: '#FFD25E',
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  radarInner: {
    width: 92, height: 92, borderRadius: 46, backgroundColor: '#FFE29A',
    alignItems: 'center', justifyContent: 'center',
  },
  pinCircle: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: colors.white,
    alignItems: 'center', justifyContent: 'center',
  },
  pin: {
    width: 22, height: 22, borderTopLeftRadius: 11, borderTopRightRadius: 11,
    borderBottomLeftRadius: 11, backgroundColor: colors.ink,
    transform: [{ rotate: '45deg' }], alignItems: 'center', justifyContent: 'center',
  },
  pinHole: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.marigold },
  locateTitle: { fontSize: 22, fontWeight: '900', color: colors.ink },
  locateHint: { fontSize: 14, color: colors.ink, marginTop: 4, marginBottom: 18 },
  locatePill: {
    alignSelf: 'stretch', alignItems: 'center', backgroundColor: colors.ink,
    borderRadius: 26, paddingVertical: 15,
  },
  locatePillText: { color: colors.white, fontSize: 16, fontWeight: '800' },
});