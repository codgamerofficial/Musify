import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Animated, Pressable, ActivityIndicator, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import {
  fetchAiPlaylists,
  fetchJamendoTracks,
  fetchPixabayTracks,
  fetchRecentlyPlayed,
  getApprovedTracks,
} from '../lib/api';

const MoodCard = ({ label, colors }) => (
  <LinearGradient colors={colors} style={styles.moodCard}>
    <Text style={styles.moodText}>{label}</Text>
    <Ionicons name="sparkles" size={18} color="#e2e8f0" />
  </LinearGradient>
);

const PlaylistCard = ({ title, subtitle, onPress }) => (
  <Pressable onPress={onPress} style={({ pressed }) => [pressed && { opacity: 0.9 }]}>
    <LinearGradient colors={['#111827', '#0b1224']} style={styles.playlistCard}>
      <Text style={styles.playlistTitle}>{title}</Text>
      <Text style={styles.playlistSubtitle}>{subtitle}</Text>
    </LinearGradient>
  </Pressable>
);

export default function HomeScreen() {
  const [recent, setRecent] = useState([]);
  const [aiPicks, setAiPicks] = useState([]);
  const [approved, setApproved] = useState([]);
  const [jamendo, setJamendo] = useState([]);
  const [pixabay, setPixabay] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [recentRes, aiRes, approvedRes, jamendoRes, pixabayRes] = await Promise.all([
          fetchRecentlyPlayed(8),
          fetchAiPlaylists(6),
          getApprovedTracks(8),
          fetchJamendoTracks('chill', 8),
          fetchPixabayTracks('lofi', 8),
        ]);
        setRecent(recentRes || []);
        setAiPicks(aiRes);
        setApproved(approvedRes);
        setJamendo(jamendoRes);
        setPixabay(pixabayRes);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <LinearGradient colors={['#0b1224', '#0f172a']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Welcome back</Text>
        <Text style={styles.subheading}>Dive into safe, royalty-free tracks</Text>

        {loading ? <ActivityIndicator color="#6ee7ff" /> : null}
        {error ? <Text style={styles.error}>Failed to load: {error}</Text> : null}

        <View style={styles.section}>
          <SectionHeader title="New & approved" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
            {approved.map((item) => (
              <PlaylistCard
                key={item.id}
                title={item.title}
                subtitle={`${item.artist || 'Unknown artist'} • ${item.mood || 'mood'}`}
                onPress={() => Alert.alert(item.title, `${item.artist || 'Unknown'}\nMood: ${item.mood || 'n/a'}`)}
              />
            ))}
            {approved.length === 0 ? <EmptyState text="No approved tracks yet" /> : null}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <SectionHeader title="Recently played" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
            {recent.map((item) => (
              <PlaylistCard key={item.id} title={item.title} subtitle={item.artist || 'Unknown artist'} />
            ))}
            {recent.length === 0 ? <EmptyState text="No history yet" /> : null}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <SectionHeader title="AI recommended" />
          <View style={styles.grid}>
            {aiPicks.map((p) => (
              <PlaylistCard key={p.id} title={p.name} subtitle={`${p.tracks?.length || 0} tracks`} />
            ))}
            {aiPicks.length === 0 ? <EmptyState text="No recommendations yet" /> : null}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader title="Browse Jamendo (royalty-free)" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
            {jamendo.map((item) => (
              <PlaylistCard key={item.id} title={item.title} subtitle={item.artist || 'Artist'} />
            ))}
            {jamendo.length === 0 ? <EmptyState text="No Jamendo tracks" /> : null}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <SectionHeader title="Browse Pixabay Music (royalty-free)" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
            {pixabay.map((item) => (
              <PlaylistCard key={item.id} title={item.title} subtitle={item.artist || 'Artist'} />
            ))}
            {pixabay.length === 0 ? <EmptyState text="No Pixabay tracks" /> : null}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <SectionHeader title="Moods" />
          <View style={styles.moodsRow}>
            <MoodCard label="Happy" colors={['#fbbf24', '#f97316']} />
            <MoodCard label="Sad" colors={['#60a5fa', '#3b82f6']} />
            <MoodCard label="Focus" colors={['#34d399', '#10b981']} />
            <MoodCard label="Workout" colors={['#fb7185', '#f472b6']} />
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const SectionHeader = ({ title }) => {
  const fade = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, [fade]);
  return (
    <Animated.View style={{ opacity: fade, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Pressable hitSlop={8}>
        <Text style={styles.viewAll}>See all</Text>
      </Pressable>
    </Animated.View>
  );
};

const EmptyState = ({ text }) => <Text style={styles.empty}>{text}</Text>;

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32, gap: 20 },
  heading: { color: '#e2e8f0', fontSize: 28, fontWeight: '700' },
  subheading: { color: '#94a3b8' },
  section: { gap: 12 },
  sectionTitle: { color: '#e2e8f0', fontSize: 18, fontWeight: '700' },
  viewAll: { color: '#6ee7ff' },
  horizontalList: { gap: 12 },
  playlistCard: { width: 160, padding: 12, borderRadius: 14, gap: 6, borderColor: '#1f2937', borderWidth: 1 },
  playlistTitle: { color: '#e2e8f0', fontWeight: '700' },
  playlistSubtitle: { color: '#94a3b8', fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  moodsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  moodCard: { padding: 14, borderRadius: 14, flexBasis: '47%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  moodText: { color: '#0b0f1c', fontWeight: '700' },
  empty: { color: '#64748b' },
});

