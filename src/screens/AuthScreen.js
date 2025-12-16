import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const GradientButton = ({ label, onPress, icon, loading }) => (
  <Pressable onPress={onPress} style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
    <LinearGradient colors={['#6ee7ff', '#a855f7']} start={[0, 0]} end={[1, 1]} style={styles.buttonGradient}>
      {loading ? (
        <ActivityIndicator color="#0b0f1c" />
      ) : (
        <View style={styles.buttonContent}>
          {icon ? <Ionicons name={icon} size={18} color="#0b0f1c" /> : null}
          <Text style={styles.buttonText}>{label}</Text>
        </View>
      )}
    </LinearGradient>
  </Pressable>
);

export default function AuthScreen() {
  const { signIn, signUp, signInWithGoogle, authLoading, authError } = useAuth();
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setSubmitting(true);
    if (mode === 'signin') {
      await signIn(email, password);
    } else {
      await signUp(email, password);
    }
    setSubmitting(false);
  };

  return (
    <LinearGradient colors={['#0b1224', '#0f172a', '#0b1224']} style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>LibreStream</Text>
        <Text style={styles.subtitle}>Royalty-free music, safe for Google Play</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            placeholder="you@example.com"
            placeholderTextColor="#64748b"
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
            onChangeText={setEmail}
            value={email}
          />
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            placeholder="********"
            placeholderTextColor="#64748b"
            style={styles.input}
            secureTextEntry
            onChangeText={setPassword}
            value={password}
          />
        </View>

        {authError ? <Text style={styles.error}>{authError}</Text> : null}

        <GradientButton
          label={mode === 'signin' ? 'Sign in' : 'Create account'}
          onPress={handleSubmit}
          loading={submitting || authLoading}
          icon="log-in"
        />

        <Pressable onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>
          <Text style={styles.switchText}>
            {mode === 'signin' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </Text>
        </Pressable>

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.line} />
        </View>

        <GradientButton label="Continue with Google" onPress={signInWithGoogle} icon="logo-google" loading={authLoading} />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24 },
  card: {
    backgroundColor: 'rgba(15,23,42,0.8)',
    borderRadius: 24,
    padding: 24,
    gap: 12,
  },
  title: { fontSize: 32, fontWeight: '700', color: '#e2e8f0' },
  subtitle: { color: '#94a3b8', marginBottom: 12 },
  inputGroup: { gap: 6 },
  label: { color: '#cbd5e1' },
  input: {
    backgroundColor: '#0b1224',
    borderColor: '#1f2937',
    borderWidth: 1,
    borderRadius: 12,
    color: '#e2e8f0',
    padding: 12,
  },
  button: { borderRadius: 12, overflow: 'hidden' },
  buttonPressed: { opacity: 0.9 },
  buttonGradient: { paddingVertical: 12, alignItems: 'center' },
  buttonContent: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  buttonText: { color: '#0b0f1c', fontWeight: '700', fontSize: 16 },
  switchText: { color: '#6ee7ff', textAlign: 'center', marginTop: 8 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 6 },
  line: { flex: 1, height: 1, backgroundColor: '#1f2937' },
  dividerText: { color: '#64748b' },
  error: { color: '#f87171' },
});

