import { PermissionsAndroid, Platform } from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import {
  getFirestore,
  doc,
  setDoc,
  serverTimestamp,
} from '@react-native-firebase/firestore';

// Returns true if precise location is allowed, false if only approximate.
async function askPermission() {
  if (Platform.OS !== 'android') return true; // iOS asks on first use

  const { ACCESS_FINE_LOCATION: fine, ACCESS_COARSE_LOCATION: coarse } =
    PermissionsAndroid.PERMISSIONS;
  const result = await PermissionsAndroid.requestMultiple([fine, coarse]);
  const granted = PermissionsAndroid.RESULTS.GRANTED;

  if (result[fine] === granted) return true;
  if (result[coarse] === granted) return false;
  throw new Error('Location permission was not allowed.');
}

function readPosition(options) {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(resolve, reject, options);
  });
}

async function getPosition(precise) {
  if (precise) {
    try {
      return await readPosition({
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
      });
    } catch (error) {
      if (error.code !== 3) throw error; // 3 means timed out
    }
  }

  // Wi-Fi / mobile network location, accepting one up to 5 minutes old coarse location
  return readPosition({
    enableHighAccuracy: false,
    timeout: 30000,
    maximumAge: 300000,
  });
}

export async function saveLocation(user) {
  const precise = await askPermission();
  const { coords } = await getPosition(precise);

  await setDoc(
    doc(getFirestore(), 'users', user.uid),
    {
      email: user.email,
      location: {
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: coords.accuracy,
      },
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}