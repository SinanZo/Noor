import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Button } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';

export default function ProfileScreen() {
  const { user, login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit() {
    if (busy || !email.trim() || !password) return;
    setBusy(true); setError('');
    try { await login(email, password); }
    catch { setError('Unable to sign in. Check your connection, credentials, and API configuration.'); }
    finally { setPassword(''); setBusy(false); }
  }
  return <SafeAreaView style={styles.container}>
    <View style={styles.content}>
      <Text style={styles.title}>Profile</Text>
      {user ? <>
        <Text>{user.name || user.email}</Text>
        <Button title="Sign out" onPress={() => { logout(); setEmail(''); setPassword(''); setError(''); }} />
      </> : <>
        <TextInput style={styles.input} accessibilityLabel="Email" placeholder="Email" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} value={email} onChangeText={setEmail} editable={!busy} />
        <TextInput style={styles.input} accessibilityLabel="Password" placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} editable={!busy} />
        <Button title={busy ? 'Signing in…' : 'Sign in'} onPress={submit} disabled={busy || !email.trim() || !password} />
        {!!error && <Text accessibilityRole="alert">{error}</Text>}
      </>}
    </View>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5DC' },
  content: { flex: 1, justifyContent: 'center', padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#009688', marginBottom: 10 },
  input: { borderWidth: 1, borderColor: '#64748b', borderRadius: 8, padding: 12, backgroundColor: '#fff', color: '#111827' },
});
