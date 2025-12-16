import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ActivityIndicator, FlatList, Alert } from 'react-native';
import { supabase } from '../lib/supabase';

const JAMENDO_ENDPOINT = 'https://api.jamendo.com/v3.0/tracks/';

export default function PlaylistGeneratorScreen() {
  const [mood, setMood] = useState('happy');
  const [timeOfDay, setTimeOfDay] = useState('day');
  const [historyHint, setHistoryHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [tracks, setTracks] = useState([]);

  const generate = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        client_id: process.env.EXPO_PUBLIC_JAMENDO_CLIENT_ID || '',
        format: 'json',
        limit: '10',
        include: 'musicinfo',
        tags: mood,
        order: timeOfDay === 'night' ? 'popularity_week' : 'popularity_total',
      });
      const res = await fetch(`${JAMENDO_ENDPOINT}?${params.toString()}`);
      const json = await res.json();
      const jamTracks = json?.results?.map((t) => ({
        id: t.id,
        name: t.name,
        artist: t.artist_name,
        url: t.audio,
      }));
      setTracks(jamTracks || []);

      await supabase.from('ai_playlists').insert({
        name: `${mood} - ${timeOfDay}`,
        tracks: jamTracks,
        history_hint: historyHint,
      });
    } catch (error) {
      Alert.alert('Failed to generate', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI Playlist generator</Text>
      <Text style={styles.subtitle}>Royalty-free picks only</Text>

      <Text style={styles.label}>Mood</Text>
      <TextInput style={styles.input} value={mood} onChangeText={setMood} placeholder="happy, chill, focus" />

      <Text style={styles.label}>Time of day</Text>
      <TextInput style={styles.input} value={timeOfDay} onChangeText={setTimeOfDay} placeholder="day or night" />

      <Text style={styles.label}>Listening history hint</Text>
      <TextInput
        style={[styles.input, { height: 80 }]}
        value={historyHint}
        onChangeText={setHistoryHint}
        placeholder="e.g. likes acoustic, tempo < 120"
        multiline
      />

      <Pressable style={styles.button} onPress={generate} disabled={loading}>
        {loading ? <ActivityIndicator color="#0b1224" /> : <Text style={styles.buttonText}>Generate playlist</Text>}
      </Pressable>

      <FlatList
        data={tracks}
        keyExtractor={(item) => item.id?.toString() ?? item.url}
        contentContainerStyle={{ gap: 10, marginTop: 12 }}
        renderItem={({ item }) => (
          <View style={styles.trackCard}>
            <Text style={styles.trackTitle}>{item.name}</Text>
            <Text style={styles.trackArtist}>{item.artist}</Text>
          </View>
        )}
        ListEmptyComponent={!loading ? <Text style={styles.empty}>No tracks yet</Text> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1224', padding: 16 },
  title: { color: '#e2e8f0', fontSize: 22, fontWeight: '700' },
  subtitle: { color: '#94a3b8', marginBottom: 12 },
  label: { color: '#cbd5e1', marginTop: 6 },
  input: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#1f2937',
    color: '#e2e8f0',
    borderRadius: 12,
    padding: 12,
    marginTop: 4,
  },
  button: {
    backgroundColor: '#6ee7ff',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: { color: '#0b1224', fontWeight: '700' },
  trackCard: {
    backgroundColor: '#0f172a',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  trackTitle: { color: '#e2e8f0', fontWeight: '700' },
  trackArtist: { color: '#94a3b8', fontSize: 12 },
  empty: { color: '#64748b', textAlign: 'center', marginTop: 12 },
});

