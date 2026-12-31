import React, { useState, useEffect, useRef } from 'react';
import { View, AppState } from 'react-native';
import { getAuth, onAuthStateChanged } from '@react-native-firebase/auth';
import { startNotifications } from './android/app/src/main/components/notifications';
import MainTabs from './android/app/src/main/components/MainTabs';
import LoginScreen from './android/app/src/main/Screen/LoginScreen';
import * as Sentry from '@sentry/react-native';

Sentry.init({
  dsn: 'https://7913573070921a74563b9450c64b5822@o4512683741020160.ingest.us.sentry.io/4512683744624640',

  // Adds more context data to events (IP address, cookies, user, etc.)
  // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
  sendDefaultPii: true,

  // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
  tracesSampleRate: 1.0,

  // Profiles a share of sampled traces. Adjust this value in production.
  profilesSampleRate: 1.0,

  // Enable Logs
  enableLogs: true,

  // Define how likely Replay events are sampled.
  // This sets the sample rate to be 10%. You may want this to be 100% while
  // in development and sample at a lower rate in production
  replaysSessionSampleRate: 0.1,

  // Define how likely Replay events are sampled when an error occurs.
  replaysOnErrorSampleRate: 1,
  integrations: [Sentry.mobileReplayIntegration(), Sentry.feedbackIntegration(), Sentry.reactNavigationIntegration()],

  // uncomment the line below to enable Spotlight (https://cli.sentry.dev/commands/local/)
  // spotlight: __DEV__,
});

export default Sentry.wrap(function App() {
  const [user, setUser] = useState(); // undefined means still checking the 
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (newState) => {
      if (newState === 'background') {
        console.log('App moved to the BACKGROUND');
      } else if (newState === 'active' && appState.current !== 'active') {
        console.log('App returned to the FOREGROUND');
      }
      appState.current = newState;
      
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => onAuthStateChanged(getAuth(), setUser), []);

  useEffect(() => {
    if (user) return startNotifications(user);
  }, [user]);

  if (user === undefined) {
    return  <View style={{ flex: 1, backgroundColor: '#2F2BD6' }} />;
  }

  return user ? (
    <MainTabs user={user} home={<LoginScreen user={user} />} />
  ) : (
    <LoginScreen user={null} />
  );
});

