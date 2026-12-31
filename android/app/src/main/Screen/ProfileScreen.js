import React, {useState} from 'react';
import { View, Text, ScrollView, Pressable, Alert, StyleSheet, StatusBar } from 'react-native';
import { User } from 'lucide-react-native';
import { getAuth, signOut } from '@react-native-firebase/auth';
import CrashTest from '../components/CrashTest';
import AddressScreen from './AddressScreen';




export default function ProfileScreen({ user }) {
  const [showAddresses, setShowAddresses] = useState(false);

  const firstPart = user.email.split('@')[0].split(/[0-9._+-]/)[0] || 'User';
  const name = user.displayName || firstPart.charAt(0).toUpperCase() + firstPart.slice(1);

  const logout = () => {
    signOut(getAuth()).catch((error) => Alert.alert('Log Out Error', error.message));
  };

  const details = [
    ['Name', name],
    ['Email', user.email],
    ['User ID', user.uid],
  ];
  if (showAddresses) {
    return <AddressScreen onBack={() => setShowAddresses(false)} />;
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFC434" />



        <View style={styles.header}>
          <Text style={styles.heading}>My Profile</Text>
        </View>

        <View style={styles.avatar}>
          <User size={56} color="#2F2BD6" />
        </View>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.email}>{user.email}</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>User Details</Text>
          {details.map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.value} selectable>{value}</Text>
            </View>
          ))}
        </View>
        <Pressable style={styles.button} onPress={() => setShowAddresses(true)}>
          <Text style={styles.buttonText}>My Addresses</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={logout}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonText}>Logout</Text>
        </Pressable>

      </ScrollView>
      <CrashTest screen='profile' />
    </View>

  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF5' },
  content: { paddingBottom: 28 },
  header: {
    height: 170,
    paddingTop: 48,
    alignItems: 'center',
    backgroundColor: '#FFC434',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    boxShadow: '0px 8px 20px 0px rgba(0, 0, 0, 0.45)'
  },
  heading: { fontSize: 28, fontWeight: '900', color: '#17154A' },
  avatar: {
    alignSelf: 'center',
    marginTop: -58,
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 5,
    borderColor: '#FFFFFF',
    backgroundColor: '#E4E3FB',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 8px 20px 0px rgba(0, 0, 0, 0.45)'
  },
  name: { fontSize: 24, fontWeight: '800', color: '#17154A', textAlign: 'center', marginTop: 12 },
  email: { fontSize: 15, color: '#77759C', textAlign: 'center', marginTop: 4 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderTopWidth: 5,
    borderTopColor: '#2F2BD6',
    margin: 22,
    padding: 20,
    boxShadow: '0px 8px 20px 0px rgba(0, 0, 0, 0.45)'
  },
  cardTitle: { fontSize: 20, fontWeight: '800', color: '#17154A' },
  row: { marginTop: 16 },
  label: { fontSize: 13, color: '#77759C', marginBottom: 3 },
  value: { fontSize: 16, fontWeight: '600', color: '#17154A' },
  button: {
    marginHorizontal: 22,
    backgroundColor: '#4140af',
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom:10,
    boxShadow: '0px 8px 20px 0px rgba(0, 0, 0, 0.45)'
  },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },

});

