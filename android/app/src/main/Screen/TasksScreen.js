import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, Alert, StyleSheet, StatusBar } from 'react-native';
import {
  getFirestore, collection, doc, addDoc, updateDoc, deleteDoc, serverTimestamp,
} from '@react-native-firebase/firestore';





const STATUS = {
  pending: { label: 'Pending', color: '#FFE29A', next: 'progress' },
  progress: { label: 'In progress', color: '#CFE0FF', next: 'done' },
  done: { label: 'Done', color: '#C9F0D5', next: 'pending' },
};

export default function TasksScreen({ user, tasks }) {
  const [title, setTitle] = useState('');
  const [editingId, setEditingId] = useState(null);
  const tasksRef = () => collection(getFirestore(), 'users', user.uid, 'tasks');
  const taskRef = (id) => doc(getFirestore(), 'users', user.uid, 'tasks', id);
  const showError = (error) => Alert.alert('Task Error', error.message);

  const stopEditing = () => {
    setEditingId(null);
    setTitle('');
  };


  const saveTask = () => {
    const text = title.trim();
    if (!text) return;
    const request = editingId
      ? updateDoc(taskRef(editingId), { title: text })
      : addDoc(tasksRef(), { title: text, status: 'pending', createdAt: serverTimestamp() });
    stopEditing();
    request.catch(showError);
  };

  const confirmDelete = (item) =>
    Alert.alert('Delete task?', item.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          if (item.id === editingId) stopEditing();
          deleteDoc(taskRef(item.id)).catch(showError);
        },
      },
    ]);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFC434" />
      <View style={styles.header}>
        <Text style={styles.heading}>My tasks</Text>
        <View style={styles.addRow}>
          <TextInput
            style={styles.input}
            placeholder={editingId ? 'Edit task' : 'New task'}
            placeholderTextColor="#77759C"
            value={title}
            onChangeText={setTitle}
            onSubmitEditing={saveTask}
          />
          <Pressable
           
            style={styles.add}
            onPress={saveTask}
          >
            <Text style={styles.addText}>{editingId ? '✓' : '+'}</Text>
          </Pressable>
        </View>
        {editingId && (
          <Pressable onPress={stopEditing}>
            <Text style={styles.cancel}>Cancel editing</Text>
          </Pressable>
        )}
      </View>

      <FlatList
        data={tasks}
        
        contentContainerStyle={styles.list}

        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={styles.empty}>Add your first task above.</Text>}
        renderItem={({ item }) => {
          const status = STATUS[item.status] ?? STATUS.pending;
          return (
            <View style={styles.card}>
              <View style={styles.info}>
                <Text style={[styles.title, item.status === 'done' && styles.done]}>
                  {item.title}
                </Text>
                <Pressable
                  style={[styles.chip, { backgroundColor: status.color }]}
                  onPress={() =>
                    updateDoc(taskRef(item.id), { status: status.next }).catch(showError)
                  }
                >
                  <Text style={styles.chipText}>{status.label}</Text>
                </Pressable>
              </View>
              <Pressable
               
                hitSlop={8}
                style={styles.action}
                onPress={() => {
                  setEditingId(item.id);
                  setTitle(item.title);
                }}
              >
                <Text style={[styles.icon , styles.chipText , styles.chip,{backgroundColor:'#cac8e4'}]}>Edit</Text>
               
              </Pressable>
              <Pressable
                
                hitSlop={8}
                style={styles.action}
                onPress={() => confirmDelete(item)}
              >
               
                <Text style={[styles.icon , styles.chipText , styles.chip,{backgroundColor:'#ee8b7a'}]}>Delete</Text>
              
                </Pressable>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    backgroundColor: '#FFC434', padding: 24, paddingTop: 52,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
    boxShadow: '0px 8px 20px 0px rgba(0, 0, 0, 0.45)'
  },
  heading: { fontSize: 34, fontWeight: '900', color: '#17154A', marginBottom: 16 },
  addRow: { flexDirection: 'row', alignItems: 'center' },
  input: {
    flex: 1, backgroundColor: '#FFFFFF', borderRadius: 16,
    paddingHorizontal: 16, paddingVertical: 12, color: '#17154A',
  },
  add: {
    width: 48, height: 48, borderRadius: 24, marginLeft: 10,
    backgroundColor: '#17154A', alignItems: 'center', justifyContent: 'center',
  },
  addText: { color: '#FFFFFF', fontSize: 26 },
  list: { padding: 20 },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF4D1',
    borderRadius: 18, padding: 16, marginBottom: 12,
  },
  info: { flex: 1, marginRight: 12 },
  title: { fontSize: 17, fontWeight: '700', color: '#17154A', marginBottom: 8 },
  done: { textDecorationLine: 'line-through', color: '#77759C' },
  chip: { alignSelf: 'flex-start', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6 },
  chipText: { fontSize: 13, fontWeight: '700', color: '#17154A' },
  action: { padding: 6 },
  icon: { fontSize: 20 },
  cancel: { color: '#17154A', fontWeight: '700', marginTop: 12 },
  empty: { textAlign: 'center', color: '#77759C', marginTop: 40 },
});