import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, Switch, ActivityIndicator, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { v4 as uuid } from 'uuid';
import { supabase } from '../lib/supabase';

export default function UploadScreen() {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [mood, setMood] = useState('');
  const [creatorOwned, setCreatorOwned] = useState(true);
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const pickAudio = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: ['audio/mpeg', 'audio/wav'] });
    if (res.type === 'success') setAudioFile(res);
  };

  const pickCover = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, quality: 0.7 });
    if (!res.canceled) setCoverFile(res.assets[0]);
  };

  const uploadToStorage = async (bucket, fileUri, ext, mimeType) => {
    const response = await fetch(fileUri);
    const blob = await response.blob();
    const path = `${uuid()}.${ext}`;
    const { data, error } = await supabase.storage.from(bucket).upload(path, blob, { contentType: mimeType });
    if (error) throw error;
    return data.path;
  };

  const handleSubmit = async () => {
    if (!audioFile) {
      Alert.alert('Missing audio', 'Please choose an MP3 or WAV file.');
      return;
    }
    setUploading(true);
    try {
      const audioExt = audioFile.name?.split('.').pop() || 'mp3';
      const audioMime = audioExt === 'wav' ? 'audio/wav' : 'audio/mpeg';
      const audioPath = await uploadToStorage('tracks', audioFile.uri, audioExt, audioMime);
      let coverPath = null;
      if (coverFile) {
        const coverExt = coverFile.uri.split('.').pop() || 'jpg';
        coverPath = await uploadToStorage('covers', coverFile.uri, coverExt, 'image/jpeg');
      }

      await supabase.from('pending_tracks').insert({
        title,
        artist,
        mood,
        creator_owned: creatorOwned,
        audio_path: audioPath,
        cover_path: coverPath,
      });
      Alert.alert('Uploaded', 'Track submitted for moderation.');
      setTitle('');
      setArtist('');
      setMood('');
      setAudioFile(null);
      setCoverFile(null);
    } catch (error) {
      Alert.alert('Upload failed', error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Upload your track</Text>
      <Text style={styles.subheading}>Creator-owned, royalty-free only</Text>

      <Field label="Title" value={title} onChangeText={setTitle} />
      <Field label="Artist" value={artist} onChangeText={setArtist} />
      <Field label="Mood" value={mood} onChangeText={setMood} placeholder="Happy, Focus, etc." />

      <View style={styles.row}>
        <Text style={styles.label}>Creator-owned</Text>
        <Switch value={creatorOwned} onValueChange={setCreatorOwned} />
      </View>

      <UploadButton label={audioFile ? 'Audio selected' : 'Pick MP3/WAV'} onPress={pickAudio} />
      <UploadButton label={coverFile ? 'Cover selected' : 'Pick cover image'} onPress={pickCover} />

      <Pressable style={styles.submit} onPress={handleSubmit} disabled={uploading}>
        {uploading ? <ActivityIndicator color="#0b1224" /> : <Text style={styles.submitText}>Submit for review</Text>}
      </Pressable>
    </View>
  );
}

const Field = (props) => (
  <View style={{ gap: 6 }}>
    <Text style={styles.label}>{props.label}</Text>
    <TextInput style={styles.input} placeholderTextColor="#64748b" {...props} />
  </View>
);

const UploadButton = ({ label, onPress }) => (
  <Pressable style={styles.uploadButton} onPress={onPress}>
    <Text style={styles.uploadText}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b1224', padding: 16, gap: 12 },
  heading: { color: '#e2e8f0', fontSize: 22, fontWeight: '700' },
  subheading: { color: '#94a3b8', marginBottom: 6 },
  label: { color: '#cbd5e1' },
  input: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#1f2937',
    color: '#e2e8f0',
    borderRadius: 12,
    padding: 12,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 4 },
  uploadButton: {
    backgroundColor: '#111827',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  uploadText: { color: '#6ee7ff', textAlign: 'center' },
  submit: {
    backgroundColor: '#6ee7ff',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  submitText: { color: '#0b1224', fontWeight: '700' },
});

