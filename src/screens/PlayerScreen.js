import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Slider from '@react-native-community/slider';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { addPlaylistItem, likeTrack as likeTrackApi, recordRecentlyPlayed } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const SAMPLE_TRACK = {
  title: 'Happy Day',
  artist: 'Pixabay Artist',
  url: 'https://cdn.pixabay.com/download/audio/2021/09/30/audio_4c8b5a4c5d.mp3?filename=happy-day-113985.mp3',
  cover:
    'https://cdn.pixabay.com/photo/2020/03/09/20/40/background-4912390_1280.jpg',
};

export default function PlayerScreen() {
  const soundRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(1);
  const [loading, setLoading] = useState(false);
  const [liked, setLiked] = useState(false);
  const [error, setError] = useState(null);
  const [loggedPlay, setLoggedPlay] = useState(false);
  const { session } = useAuth();

  useEffect(() => {
    const setup = async () => {
      setLoading(true);
      setError(null);
      try {
        const { sound } = await Audio.Sound.createAsync({ uri: SAMPLE_TRACK.url }, { shouldPlay: false }, onPlaybackStatusUpdate);
        soundRef.current = sound;
        const status = await sound.getStatusAsync();
        if (status.isLoaded) setDuration(status.durationMillis || 1);
      } catch (err) {
        setError('Failed to load stream');
      } finally {
        setLoading(false);
      }
    };
    setup();
    return () => {
      soundRef.current?.unloadAsync();
    };
  }, []);

  const onPlaybackStatusUpdate = (status) => {
    if (!status.isLoaded) return;
    setPosition(status.positionMillis);
    setDuration(status.durationMillis || 1);
    setIsPlaying(status.isPlaying);
  };

  const togglePlay = async () => {
    if (!soundRef.current) return;
    const status = await soundRef.current.getStatusAsync();
    if (status.isLoaded) {
      if (status.isPlaying) {
        await soundRef.current.pauseAsync();
      } else {
        await soundRef.current.playAsync();
        if (!loggedPlay) {
          await recordRecentlyPlayed({
            user_id: session?.user?.id ?? null,
            track_url: SAMPLE_TRACK.url,
            title: SAMPLE_TRACK.title,
            artist: SAMPLE_TRACK.artist,
          });
          setLoggedPlay(true);
        }
      }
    }
  };

  const seek = async (value) => {
    if (!soundRef.current) return;
    await soundRef.current.setPositionAsync(value);
  };

  const likeTrack = async () => {
    setLiked(true);
    await likeTrackApi(session?.user?.id ?? null, SAMPLE_TRACK.url);
  };

  const addToPlaylistAction = async () => {
    await addPlaylistItem(session?.user?.id ?? null, SAMPLE_TRACK.url, 'Sample add');
  };

  const nextTrack = () => {};
  const prevTrack = () => {};

  const formatTime = (ms) => {
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60)
      .toString()
      .padStart(2, '0');
    const s = (totalSec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.artwork}>
        <Text style={styles.coverEmoji}>🎧</Text>
      </View>
      <Text style={styles.title}>{SAMPLE_TRACK.title}</Text>
      <Text style={styles.subtitle}>{SAMPLE_TRACK.artist}</Text>

      <Slider
        style={{ width: '100%', height: 40 }}
        minimumValue={0}
        maximumValue={duration}
        value={position}
        minimumTrackTintColor="#6ee7ff"
        maximumTrackTintColor="#334155"
        thumbTintColor="#6ee7ff"
        onSlidingComplete={seek}
      />
      <View style={styles.timeRow}>
        <Text style={styles.time}>{formatTime(position)}</Text>
        <Text style={styles.time}>{formatTime(duration)}</Text>
      </View>

      <View style={styles.controls}>
        <IconButton icon="play-skip-back" onPress={prevTrack} />
        <IconButton icon={isPlaying ? 'pause' : 'play'} onPress={togglePlay} size={48} />
        <IconButton icon="play-skip-forward" onPress={nextTrack} />
      </View>

      <View style={styles.actions}>
        <Pressable onPress={likeTrack} style={styles.action}>
          <Ionicons name={liked ? 'heart' : 'heart-outline'} size={22} color="#f87171" />
          <Text style={styles.actionText}>Like</Text>
        </Pressable>
        <Pressable onPress={addToPlaylistAction} style={styles.action}>
          <Ionicons name="add-circle-outline" size={22} color="#6ee7ff" />
          <Text style={styles.actionText}>Add to playlist</Text>
        </Pressable>
      </View>

      {loading ? <Text style={styles.loading}>Loading stream...</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const IconButton = ({ icon, onPress, size = 32 }) => (
  <Pressable onPress={onPress} style={styles.iconButton} hitSlop={8}>
    <Ionicons name={icon} size={size} color="#e2e8f0" />
  </Pressable>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1224', padding: 24, alignItems: 'center', gap: 16 },
  artwork: {
    width: 260,
    height: 260,
    borderRadius: 24,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  coverEmoji: { fontSize: 64 },
  title: { color: '#e2e8f0', fontSize: 24, fontWeight: '700' },
  subtitle: { color: '#94a3b8' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 24 },
  iconButton: {
    backgroundColor: '#111827',
    padding: 10,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  actions: { flexDirection: 'row', gap: 16 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0f172a',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  actionText: { color: '#e2e8f0' },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  time: { color: '#94a3b8', fontVariant: ['tabular-nums'] },
  loading: { color: '#94a3b8' },
  error: { color: '#f87171' },
});

