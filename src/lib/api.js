import { supabase } from './supabase';

export const getApprovedTracks = async (limit = 20) => {
  const { data, error } = await supabase.from('approved_tracks').select('*').order('approved_at', { ascending: false }).limit(limit);
  if (error) throw error;
  return data ?? [];
};

export const recordRecentlyPlayed = async (entry) => {
  const { error } = await supabase.from('recently_played').insert(entry);
  if (error) throw error;
};

export const likeTrack = async (userId, trackUrl) => {
  const { error } = await supabase.from('track_likes').upsert({ user_id: userId, track_url: trackUrl });
  if (error) throw error;
};

export const addPlaylistItem = async (userId, trackUrl, note) => {
  const { error } = await supabase.from('playlist_items').insert({ user_id: userId, track_url: trackUrl, note });
  if (error) throw error;
};

export const fetchAiPlaylists = async (limit = 10) => {
  const { data, error } = await supabase.from('ai_playlists').select('*').order('created_at', { ascending: false }).limit(limit);
  if (error) throw error;
  return data ?? [];
};

export const fetchRecentlyPlayed = async (limit = 10) => {
  const { data, error } = await supabase
    .from('recently_played')
    .select('*')
    .order('played_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
};

const JAMENDO_ENDPOINT = 'https://api.jamendo.com/v3.0/tracks/';
const PIXABAY_ENDPOINT = 'https://pixabay.com/api/audio/';

export const fetchJamendoTracks = async (tags = 'chill', limit = 10) => {
  const params = new URLSearchParams({
    client_id: process.env.EXPO_PUBLIC_JAMENDO_CLIENT_ID || '',
    format: 'json',
    limit: String(limit),
    include: 'musicinfo',
    tags,
    order: 'popularity_total',
  });
  const res = await fetch(`${JAMENDO_ENDPOINT}?${params.toString()}`);
  if (!res.ok) throw new Error('Jamendo fetch failed');
  const json = await res.json();
  return (json?.results || []).map((t) => ({
    id: t.id,
    title: t.name,
    artist: t.artist_name,
    url: t.audio,
    cover: t.image,
  }));
};

export const fetchPixabayTracks = async (q = 'lofi', limit = 10) => {
  const params = new URLSearchParams({
    key: process.env.EXPO_PUBLIC_PIXABAY_API_KEY || '',
    q,
    per_page: String(limit),
  });
  const res = await fetch(`${PIXABAY_ENDPOINT}?${params.toString()}`);
  if (!res.ok) throw new Error('Pixabay fetch failed');
  const json = await res.json();
  return (json?.hits || []).map((t) => ({
    id: t.id,
    title: t.tags,
    artist: t.user,
    url: t.audio,
    cover: t.userImageURL,
  }));
};

