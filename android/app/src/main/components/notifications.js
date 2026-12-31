import { PermissionsAndroid, Platform, Alert } from 'react-native';
import {
  getMessaging,
  getToken,
  onTokenRefresh,
  onMessage,
} from '@react-native-firebase/messaging';
import { getFirestore, doc, setDoc } from '@react-native-firebase/firestore';

export function startNotifications(user) {
  let stopped = false;
  let stops = [];

  const saveToken = (fcmToken) =>
    setDoc(doc(getFirestore(), 'users', user.uid), { fcmToken }, { merge: true });

  async function start() {
    if (Platform.OS !== 'android') return; 

    if (Platform.Version >= 33) {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
      if (result !== PermissionsAndroid.RESULTS.GRANTED) return;
    }

    const messaging = getMessaging();
    const token = await getToken(messaging);
    if (stopped) return;
    console.log('FCM token:', token);
    await saveToken(token);
    if (stopped) return;

    stops = [
      onTokenRefresh(messaging, saveToken),
     
      onMessage(messaging, (message) => {
        Alert.alert(
          message.notification?.title ?? 'New message',
          message.notification?.body ?? '',
        );
      }),
    ];
  }

  start().catch((error) => console.warn('Notifications:', error.message));

  return () => {
    stopped = true;
    stops.forEach((stop) => stop());
  };
}