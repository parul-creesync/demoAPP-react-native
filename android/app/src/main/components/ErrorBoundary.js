import React, { Component } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { getAuth } from '@react-native-firebase/auth';
import { getCrashlytics, log, recordError, setUserId } from '@react-native-firebase/crashlytics';
import * as Sentry from '@sentry/react-native';


export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }


  componentDidCatch(error, info) {
  const uid = getAuth().currentUser?.uid ?? 'logged-out';

  try {
    const crashlytics = getCrashlytics();
    setUserId(crashlytics, uid);
    log(crashlytics, info.componentStack ?? 'No component stack');
    recordError(crashlytics, error);
  } catch (e) {
    console.warn('Crashlytics:', e.message);
     recordError(getCrashlytics(), error);
  }

  try {
    Sentry.captureException(error, {
      user: { id: uid },
      extra: { componentStack: info.componentStack },
    });
  } catch (e) {
    console.warn('Sentry:', e.message);
    Sentry.captureException(error)
  }
}

  render() {
    
    if (!this.state.hasError) return this.props.children;

    
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.text}>Sorry about that. Let's start again.</Text>
        <Pressable style={styles.button} onPress={() => this.setState({ hasError: false })}>
          <Text style={styles.buttonText}>
           Go to Home
          </Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  screen: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    padding: 28, backgroundColor: '#FFFDF5',
  },
  title: { fontSize: 24, fontWeight: '900', color: '#17154A' },
  text: { fontSize: 15, color: '#77759C', marginTop: 8, marginBottom: 24 },
  button: {
    backgroundColor: '#FFC434', borderRadius: 30,
    paddingHorizontal: 34, paddingVertical: 15,
  },
  buttonText: { color: '#17154A', fontSize: 16, fontWeight: '800' },
});


