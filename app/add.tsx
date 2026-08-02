import DateTimePicker from '@react-native-community/datetimepicker';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../lib/AuthContext';
import { addTransaction, fetchCategories } from '../lib/data';
import { theme } from '../lib/theme';
import type { Category, TransactionType } from '../lib/types';

function toDateOnly(d: Date) {
  return d.toISOString().slice(0, 10);
}

export default function AddTransactionScreen() {
  const { type: typeParam } = useLocalSearchParams<{ type?: string }>();
  const { session } = useAuth();
  const [type, setType] = useState<TransactionType>(typeParam === 'income' ? 'income' : 'expense');
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories(type).then((cats) => {
      setCategories(cats);
      setCategoryId((current) => current ?? cats[0]?.id ?? null);
    });
  }, [type]);

  const onSave = async () => {
    const parsedAmount = Number(amount.replace(',', '.'));
    if (!parsedAmount || parsedAmount <= 0) {
      setError('Ingresa un monto válido.');
      return;
    }
    if (!session?.user.id) return;

    setSaving(true);
    setError(null);
    try {
      await addTransaction(session.user.id, {
        type,
        amount: parsedAmount,
        category_id: categoryId,
        description: description.trim() || null,
        occurred_on: toDateOnly(date),
      });
      router.back();
    } catch (e: any) {
      setError(e?.message ?? 'No se pudo guardar la transacción.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <View style={styles.typeSwitch}>
        <TouchableOpacity
          style={[styles.typeButton, type === 'expense' && { backgroundColor: theme.expense }]}
          onPress={() => {
            setType('expense');
            setCategoryId(null);
          }}
        >
          <Text style={styles.typeText}>Gasto</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typeButton, type === 'income' && { backgroundColor: theme.income }]}
          onPress={() => {
            setType('income');
            setCategoryId(null);
          }}
        >
          <Text style={styles.typeText}>Ingreso</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Monto</Text>
      <TextInput
        style={styles.amountInput}
        placeholder="0.00"
        placeholderTextColor={theme.textMuted}
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
      />

      <Text style={styles.label}>Categoría</Text>
      <View style={styles.chipsWrap}>
        {categories.map((c) => (
          <TouchableOpacity
            key={c.id}
            style={[
              styles.chip,
              categoryId === c.id && { backgroundColor: c.color, borderColor: c.color },
            ]}
            onPress={() => setCategoryId(c.id)}
          >
            <Text style={[styles.chipText, categoryId === c.id && { color: '#fff' }]}>{c.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Fecha</Text>
      <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
        <Text style={styles.dateText}>
          {date.toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' })}
        </Text>
      </TouchableOpacity>
      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onChange={(_, selected) => {
            setShowDatePicker(Platform.OS === 'ios');
            if (selected) setDate(selected);
          }}
          maximumDate={new Date()}
        />
      )}

      <Text style={styles.label}>Nota (opcional)</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej. supermercado, cena, etc."
        placeholderTextColor={theme.textMuted}
        value={description}
        onChangeText={setDescription}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity
        style={[styles.saveButton, { backgroundColor: type === 'income' ? theme.income : theme.expense }]}
        onPress={onSave}
        disabled={saving}
      >
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Guardar</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  typeSwitch: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
  },
  typeText: { color: theme.text, fontWeight: '700' },
  label: { color: theme.textMuted, fontSize: 13, marginBottom: 8, marginTop: 4 },
  amountInput: {
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: theme.text,
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 20,
  },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.card,
  },
  chipText: { color: theme.text, fontSize: 13 },
  dateButton: {
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 20,
  },
  dateText: { color: theme.text, fontSize: 15 },
  input: {
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: theme.text,
    fontSize: 15,
    marginBottom: 20,
  },
  error: { color: theme.danger, marginBottom: 12, textAlign: 'center' },
  saveButton: { borderRadius: 12, paddingVertical: 15, alignItems: 'center' },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
