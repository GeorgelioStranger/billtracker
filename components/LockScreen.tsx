import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../lib/AuthContext';
import { theme } from '../lib/theme';

export function LockScreen() {
  const { unlock, signOut } = useAuth();
  const [failed, setFailed] = useState(false);

  const tryUnlock = async () => {
    setFailed(false);
    const ok = await unlock();
    if (!ok) setFailed(true);
  };

  useEffect(() => {
    tryUnlock();
  }, []);

  return (
    <View style={styles.container}>
      <Ionicons name="lock-closed" size={56} color={theme.textMuted} />
      <Text style={styles.title}>BillTracker está bloqueado</Text>
      {failed ? (
        <Text style={styles.error}>No se pudo verificar tu identidad. Intenta de nuevo.</Text>
      ) : null}

      <TouchableOpacity style={styles.button} onPress={tryUnlock}>
        <Text style={styles.buttonText}>Desbloquear con Face ID</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={signOut}>
        <Text style={styles.signOut}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  title: { color: theme.text, fontSize: 20, fontWeight: '700', marginTop: 16 },
  error: { color: theme.danger, marginTop: 12, textAlign: 'center' },
  button: {
    backgroundColor: theme.accent,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginTop: 28,
  },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  signOut: { color: theme.textMuted, marginTop: 20, fontSize: 13 },
});
