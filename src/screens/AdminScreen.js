import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert, ActivityIndicator } from 'react-native';
import { supabase } from '../lib/supabase';

export default function AdminScreen() {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPending = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('pending_tracks').select('*').order('created_at', { ascending: false });
    if (error) Alert.alert('Error', error.message);
    setTracks(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const approve = async (track) => {
    await supabase.from('approved_tracks').insert({ ...track, approved_at: new Date().toISOString() });
    await supabase.from('pending_tracks').delete().eq('id', track.id);
    fetchPending();
  };

  const reject = async (track) => {
    await supabase.from('pending_tracks').delete().eq('id', track.id);
    fetchPending();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Moderation queue</Text>
      {loading ? <ActivityIndicator color="#6ee7ff" /> : null}
      <FlatList
        data={tracks}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ gap: 12, paddingVertical: 8 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.trackTitle}>{item.title}</Text>
            <Text style={styles.trackMeta}>{item.artist}</Text>
            <Text style={styles.trackMeta}>Mood: {item.mood}</Text>
            <View style={styles.row}>
              <ActionButton label="Approve" onPress={() => approve(item)} />
              <ActionButton label="Reject" danger onPress={() => reject(item)} />
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No pending uploads 🎉</Text>}
      />
    </View>
  );
}

const ActionButton = ({ label, onPress, danger }) => (
  <Pressable onPress={onPress} style={[styles.action, danger && styles.danger]}>
    <Text style={[styles.actionText, danger && styles.dangerText]}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1224', padding: 16 },
  title: { color: '#e2e8f0', fontSize: 22, fontWeight: '700', marginBottom: 8 },
  card: {
    backgroundColor: '#0f172a',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
    gap: 4,
  },
  trackTitle: { color: '#e2e8f0', fontWeight: '700' },
  trackMeta: { color: '#94a3b8', fontSize: 12 },
  row: { flexDirection: 'row', gap: 8, marginTop: 8 },
  action: {
    backgroundColor: '#111827',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  danger: { backgroundColor: '#1f2937', borderColor: '#b91c1c' },
  actionText: { color: '#6ee7ff', fontWeight: '600' },
  dangerText: { color: '#f87171' },
  empty: { color: '#64748b', textAlign: 'center', marginTop: 32 },
});

