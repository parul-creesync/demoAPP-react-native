import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  Text,
  Pressable,
  StyleSheet,
  BackHandler,
  StatusBar
} from 'react-native';

import { WebView } from 'react-native-webview';
import { getFirestore, doc, getDoc } from '@react-native-firebase/firestore';

export default function DetailsScreen({ user, onBack }) {
  const [location, setLocation] = useState(null);
  const [message, setMessage] = useState('Loading…');
  const [showMap, setShowMap] = useState(false);




  useEffect(() => {
    getDoc(doc(getFirestore(), 'users', user.uid))
      .then((snapshot) => {
        const saved = snapshot.data()?.location;
        setLocation(saved ?? null);
        setMessage(saved ? '' : 'No location saved yet.');
        
      })
      .catch((error) => setMessage(error.message));
  }, [user.uid]);


  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => listener.remove();
  }, [onBack]);


  // Email sign-up has no name, so fall back to the start of the email
  const firstPart = user.email.split('@')[0].split(/[0-9._+-]/)[0] || 'friend';
  const name =
    firstPart.charAt(0).toUpperCase() + firstPart.slice(1);
  const mapHtml = location
    ? `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>html, body, #map { height: 100%; margin: 0; }</style>
</head>
<body>
  <div id="map"></div>
  <script>
    var point = [${Number(location.latitude)}, ${Number(location.longitude)}];
    var map = L.map('map').setView(point, 13);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    L.marker(point).addTo(map).bindPopup('Your Current Location').openPopup();
  </script>
</body>
</html>`
    : '';

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.scroll}
      bounces={false}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#FFC434" />

      <View style={styles.hero}>
        <View style={styles.ring} />
        <View style={styles.dot} />
        <Pressable
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && styles.backPressed]}
        >
          <Text style={styles.backText}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Welcome,{'\n'}{name} !</Text>
        <Text style={styles.subtitle}>Good to see you. Here are your details.</Text>
      </View>

      <View style={styles.sheet}>
        <Text style={styles.heading}>Account</Text>
        <View style={styles.card}>
          <Row label="Email" value={user.email} />
          <Row label="User ID" value={user.uid} last />
        </View>

        <Text style={styles.heading}>Saved location</Text>
        <View style={styles.card}>
          {location ? (
            <>
              <Row label="Latitude" value={location.latitude} />
              <Row label="Longitude" value={location.longitude} />
              <Row label="Accuracy" value={`${Math.round(location.accuracy)} meter`} last />
            </>
          ) : (
            <Text style={styles.message}>{message}</Text>
          )}
        </View>
        {location && (
          <>

            <Pressable
              onPress={() => setShowMap(!showMap)}
              style={({ pressed }) => [styles.mapButton, pressed && styles.mapButtonPressed]}
            >
              <Text style={styles.mapButtonText}>
                {showMap ? 'Hide map' : 'Show location on map'}
              </Text>
            </Pressable>



            {showMap && (
              <View style={styles.mapShadow}>
                <View style={styles.mapBox}>
                  <WebView
                    nestedScrollEnabled
                    originWhitelist={['*']}
                    source={{ html: mapHtml, baseUrl: 'https://com.awesomeproject' }}
                  />
                </View>
              </View>
            )}
          </>
        )}
      </View>


    </ScrollView>
  );
}

function Row({ label, value, last }) {
  return (
    <View style={[styles.row, last && styles.lastRow]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value} >{value}</Text>
    </View>
  );
}


const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFC434' },
  scroll: { flexGrow: 1 },

  hero: {
    paddingHorizontal: 28,
    paddingTop: 52,
    paddingBottom: 30,
    overflow: 'hidden',
  },
  ring: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 34,
    borderColor: '#FFD66B',
    top: -90,
    right: -90,
  },
  dot: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    top: 56,
    right: 36,
  },
  back: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 9,
    marginBottom: 36,
  },

  backPressed: { opacity: 0.75 },
  backText: { color: '#17154A', fontSize: 15, fontWeight: '800' },
  title: { fontSize: 40, fontWeight: '900', letterSpacing: -1, color: '#17154A' },
  subtitle: { fontSize: 15, color: '#17154A', marginTop: 8 },

  sheet: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    padding: 28,
  },
  heading: { fontSize: 18, fontWeight: '800', color: '#17154A', marginBottom: 12 },
  card: {
    backgroundColor: '#FFF4D1',
    borderRadius: 20,
    paddingHorizontal: 18,
    marginBottom: 28,
  },

  mapShadow: {
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    padding: 6,
    marginBottom: 20,
    boxShadow: '0px 10px 24px rgba(47, 46, 66, 0.7)',
  },
  mapBox: { height: 280, borderRadius: 16, overflow: 'hidden' },

  mapButton: {
    backgroundColor: '#a3a9dd',
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 18,
    boxShadow: '0px 6px 14px rgba(105, 77, 9, 0.45)',
  },
  mapButtonPressed: { transform: [{ scale: 0.97 }], boxShadow: 'none' },
  mapButtonText: { color: '#17154A', fontSize: 16, fontWeight: '800' },

  row: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#FFE29A' },
  lastRow: { borderBottomWidth: 0 },
  label: { fontSize: 13, color: '#77759C', marginBottom: 4 },
  value: { fontSize: 17, fontWeight: '600', color: '#17154A' },
  message: { fontSize: 16, color: '#77759C', paddingVertical: 18 },
});
