import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Pressable, Alert, StyleSheet, BackHandler,StatusBar } from 'react-native';
import { getAuth } from '@react-native-firebase/auth';
import {
  getFirestore, collection, doc, setDoc, deleteDoc, onSnapshot,
} from '@react-native-firebase/firestore';
 import AddressForm from './AddressForm';
 import { Ionicons } from '@react-native-vector-icons/ionicons/static';

export default function AddressScreen({ onBack }) {
  const uid = getAuth().currentUser.uid;
  const [list, setList] = useState([]);
  const [defaultId, setDefaultId] = useState(null);
  const [editing, setEditing] = useState(null); // null = list, {} = new

  const userRef = () => doc(getFirestore(), 'users', uid);
  const addressesRef = () => collection(getFirestore(), 'users', uid, 'addresses');
  const showError = (e) => Alert.alert('Address Error', e.message);

  useEffect(() => {
    const stopList = onSnapshot(
      addressesRef(),
      (snap) => setList(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      showError,
    );
    const stopUser = onSnapshot(
      userRef(),
      (snap) => setDefaultId(snap.data()?.defaultAddressId ?? null),
      showError,
    );
    return () => {
      stopList();
      stopUser();
    };
  }, [uid]);


  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      editing ? setEditing(null) : onBack();
      return true;
    });
    return () => sub.remove();
  }, [editing, onBack]);

  const makeDefault = (id) =>
    setDoc(userRef(), { defaultAddressId: id }, { merge: true }).catch(showError);

  const save = (data) => {
    const ref = editing.id ? doc(addressesRef(), editing.id) : doc(addressesRef());
    setDoc(ref, data).catch(showError);
    if (!defaultId) makeDefault(ref.id);    // first address becomes default
    setEditing(null);
  };

  const remove = (item) =>
    Alert.alert('Delete address?', item.label, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteDoc(doc(addressesRef(), item.id)).catch(showError);
          if (item.id === defaultId) makeDefault(null);
        },
      },
    ]);

  if (editing) {
    return <AddressForm initial={editing} onSave={save} onCancel={() => setEditing(null)} />;
  }

  return (
    <View style={styles.screen}  >
        <StatusBar barStyle="dark-content" backgroundColor="#FFC434" />
      <View style={styles.header}>
        <Pressable onPress={onBack}>
          <Text style={styles.link}>‹ Back</Text>
        </Pressable>
        <Text style={styles.heading}>My Addresses</Text>
      </View>

      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.text}>No addresses yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>
              {item.label}
              {item.id === defaultId ? '  ( Default )' : ''}
            </Text>
            <Text style={styles.text}>
              {item.name}, {item.phone}
              {'\n'}
              {item.house}, {item.street},{item.landmark ? ` Near ${item.landmark},` : ''} {item.city}, {item.state} {item.pincode}
            </Text>
            <View style={styles.row}>
              <Pressable onPress={() => setEditing(item)}>
                <Text style={[styles.icon , styles.chipText , styles.chip,{backgroundColor:'#cac8e4'}]}>Edit</Text>
              </Pressable>
              <Pressable onPress={() => remove(item)}>
                <Text style={[styles.icon , styles.chipText , styles.chip,{backgroundColor:'#eca598'}]}>Delete</Text>
              </Pressable>
              {item.id !== defaultId && (
                <Pressable onPress={() => makeDefault(item.id)}>
                  <Text style={styles.link}>Set default</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}
      />

      <Pressable style={styles.button} onPress={() => setEditing({})}>
        <Text style={styles.buttonText}> <Ionicons name="add-circle" size={18} color="#0f1011" /> Add address</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF5' },
  header: { backgroundColor: '#FFC434', padding: 22, paddingTop: 48 },
  heading: { fontSize: 28, fontWeight: '900', color: '#17154A', marginTop: 6 },
  list: { padding: 16 },
  card: { backgroundColor: '#dbeaf7', borderRadius: 16, padding: 16, marginBottom: 12 },
  title: { fontSize: 17, fontWeight: '800', color: '#17154A', marginBottom: 6 },
  text: { fontSize: 14, lineHeight: 20, color: '#77759C' },
  row: { flexDirection: 'row', gap: 24, marginTop: 12 },
  link: { color: '#2F2BD6', fontWeight: '800', paddingVertical: 4 },
  delete:{color:'#e74a4a'},
  button: {
    margin: 16, backgroundColor: '#FFC434', borderRadius: 28,
    paddingVertical: 15, alignItems: 'center',
  },
  buttonText: { color: '#17154A', fontWeight: '800', fontSize: 18 },
  chip: { alignSelf: 'flex-start', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6 },
  chipText: { fontSize: 13, fontWeight: '700', color: '#2a2955' },
});

