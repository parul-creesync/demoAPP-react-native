import React, { useState, useEffect, useRef } from 'react';
import {
  Text, TextInput, Pressable, ScrollView, KeyboardAvoidingView, View, Alert, StyleSheet,
  PermissionsAndroid, Platform, Linking,
} from 'react-native';
import { WebView } from 'react-native-webview';
import Geolocation from '@react-native-community/geolocation';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';

// Use your own app name and email (Nominatim usage policy)
const APP_ID = 'AwesomeProject/parul11th@gmail.com';

const FIELDS = [
  ['name', 'Full name'],
  ['phone', 'Mobile number', 'phone-pad'],
  ['house', 'House / Flat number'],
  ['street', 'Street / Area'],
  ['landmark', 'Landmark', 'default', true],
  ['city', 'City'],
  ['state', 'State'],
  ['pincode', 'PIN code', 'number-pad'],
];

const mapHtml = (lat, lng, zoom) => `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#map{height:100%;margin:0}</style></head><body><div id="map"></div><script>
var map = L.map('map').setView([${lat}, ${lng}], ${zoom});
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  { attribution: '&copy; OpenStreetMap contributors' }).addTo(map);
var marker = L.marker([${lat}, ${lng}], { draggable: true }).addTo(map);
function send(p) { window.ReactNativeWebView.postMessage(JSON.stringify(p)); }
marker.on('dragend', function () { send(marker.getLatLng()); });
map.on('click', function (e) { marker.setLatLng(e.latlng); send(e.latlng); });
function moveTo(lat, lng) { marker.setLatLng([lat, lng]); map.setView([lat, lng], 17); }
</script></body></html>`;

export default function AddressForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({ label: 'Home', ...initial });
  const [point, setPoint] = useState(
    initial.lng != null ? { lat: initial.lat, lng: initial.lng } : null,
  );
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('Tap the map or drag the marker.');
  const mapRef = useRef(null);
  const latest = useRef(0);
  const timer = useRef(null);

  const [html] = useState(() =>
    point ? mapHtml(point.lat, point.lng, 17) : mapHtml(22.97, 78.65, 4),
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  // Pin moved: wait 1 second, then look up the address
  //reverse geocoding
  const choose = ({ lat, lng }) => {
    setPoint({ lat, lng });
    setStatus('Finding address…');
    const id = ++latest.current;
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        const res = await fetch(
          'https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1' +
          `&accept-language=en&lat=${lat}&lon=${lng}`,
          { headers: { 'User-Agent': APP_ID } },
        );
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (id !== latest.current) return;
        const a = data.address ?? {};
        setForm((f) => ({
          ...f,
          street: [a.road, a.neighbourhood || a.suburb].filter(Boolean).join(', '),
          city: a.city || a.town || a.village || a.county || '',
          state: a.state || '',
          pincode: a.postcode || '',
        }));
        setStatus(data.display_name ?? 'Please type the address.');
      } catch {
        if (id === latest.current) setStatus('Address not found. Please type it below.');
      }
    }, 1000);
  };

  const askSettings = (message, open) =>
    Alert.alert('Location unavailable', message, [
      { text: 'Choose on map', style: 'cancel' },
      { text: 'Open settings', onPress: open },
    ]);

  const useMyLocation = async () => {
    if (Platform.OS === 'android') {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );
      if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
        askSettings('Allow location in app settings.', () => Linking.openSettings());
        return;
      }
      if (result !== PermissionsAndroid.RESULTS.GRANTED) {
        setStatus('Permission denied. You can still choose on the map.');
        return;
      }
    }
    setStatus('Getting your location…');
    Geolocation.getCurrentPosition(
      ({ coords }) => {
        mapRef.current?.injectJavaScript(`moveTo(${coords.latitude}, ${coords.longitude}); true;`);
        choose({ lat: coords.latitude, lng: coords.longitude });
      },
      (error) => {
        setStatus('Could not get your location. Choose on the map.');
        if (error.code === 1) {
          askSettings('Allow location in app settings.', () => Linking.openSettings());
        } else {
          // 2 = unavailable, 3 = timed out: GPS is often switched off
          askSettings('Check that GPS / Location is turned on.', () =>
            Platform.OS === 'android'
              ? Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS')
              : Linking.openSettings(),
          );
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
    );
  };

  const submit = () => {
    const clean = { label: form.label, lat: point?.lat, lng: point?.lng };
    const found = {};
    FIELDS.forEach(([key, , , optional]) => {
      clean[key] = (form[key] ?? '').trim();
      if (!optional && !clean[key]) found[key] = 'This field is required';
    });
    if (clean.phone && !/^[6-9]\d{9}$/.test(clean.phone)) found.phone = 'Enter a 10-digit mobile number';
    if (clean.pincode && !/^\d{6}$/.test(clean.pincode)) found.pincode = 'Enter a 6-digit PIN code';
    if (!point) found.map = 'Choose a location on the map';
    setErrors(found);
    if (Object.keys(found).length === 0) onSave(clean);
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">


      <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={onCancel}>
          <Text style={styles.link}>‹ Cancel</Text>
        </Pressable>

        <View style={styles.map}>
          <WebView
            ref={mapRef}
            nestedScrollEnabled
            originWhitelist={['*']}
            source={{ html, baseUrl: 'https://com.awesomeproject' }}
            onMessage={(e) => choose(JSON.parse(e.nativeEvent.data))}
          />
        </View>

        <Pressable onPress={useMyLocation}>

          <Text style={styles.link}> <Ionicons name="location" size={18} color="#850707" /> Use my current location</Text>
        </Pressable>
        <Text style={styles.status}>{status}</Text>
        {errors.map && <Text style={styles.error}>{errors.map}</Text>}

        <View style={styles.row}>
          {['Home', 'Work', 'Other'].map((label) => (
            <Pressable
              key={label}
              style={[styles.chip, form.label === label && styles.chipOn]}
              onPress={() => setForm((f) => ({ ...f, label }))}
            >
              <Text style={styles.dark}>{label}</Text>
            </Pressable>
          ))}
        </View>

        {FIELDS.map(([key, placeholder, keyboardType, optional]) => (
          <View key={key}>
            <Text style={styles.label}>
              {placeholder}
              {optional ? ' (optional)' : <Text style={styles.star}> *</Text>}
            </Text>
            <TextInput
              style={[styles.input, errors[key] && styles.inputError]}
              placeholder={placeholder}
              placeholderTextColor="#77759C"
              keyboardType={keyboardType}
              value={form[key] ?? ''}
              onChangeText={(text) => setForm((f) => ({ ...f, [key]: text }))}
            />
            {errors[key] && <Text style={styles.error}>{errors[key]}</Text>}
          </View>
        ))}



        <Pressable style={styles.button} onPress={submit}>
          <Text style={styles.dark}>Save address</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF5' },

  content: { padding: 18, paddingTop: 48, paddingBottom: 80 },
  map: { height: 260, borderRadius: 16, overflow: 'hidden', marginVertical: 10 },
  link: { color: '#2F2BD6', fontWeight: '800', paddingVertical: 6 },
  status: { color: '#77759C', marginBottom: 10 },
  row: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  chip: { backgroundColor: '#F1F1FC', borderRadius: 18, paddingHorizontal: 18, paddingVertical: 8 },
  chipOn: { backgroundColor: '#FFC434' },
  dark: { color: '#17154A', fontWeight: '800' },
  input: {
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E0F5', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 11, marginBottom: 8, color: '#17154A',
  },
  inputError: { borderColor: '#C62828' },
  error: { color: '#C62828', fontSize: 12, marginBottom: 8 },
  button: {
    marginTop: 10, backgroundColor: '#FFC434', borderRadius: 28,
    paddingVertical: 15, alignItems: 'center',
  },
  label: { color: '#17154A', fontWeight: '700', marginBottom: 4 },
star: { color: '#C62828' },
});