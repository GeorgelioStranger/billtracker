import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { deleteTransaction, fetchTransactions, summarize } from '../../lib/data';
import { theme } from '../../lib/theme';
import type { Transaction } from '../../lib/types';
import { TransactionList } from '../../components/TransactionList';

function formatCurrency(amount: number) {
  return amount.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}

export default function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await fetchTransactions();
      setTransactions(data);
    } catch (e) {
      console.warn(e);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const onDelete = async (id: string) => {
    await deleteTransaction(id);
    load();
  };

  const now = new Date();
  const monthTransactions = transactions.filter((t) => {
    const d = new Date(`${t.occurred_on}T00:00:00`);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const summary = summarize(monthTransactions);
  const recent = transactions.slice(0, 5);

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.accent} />}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Balance de este mes</Text>
          <Text
            style={[
              styles.balanceValue,
              { color: summary.balance >= 0 ? theme.income : theme.expense },
            ]}
          >
            {formatCurrency(summary.balance)}
          </Text>

          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Ionicons name="arrow-up-circle" size={18} color={theme.income} />
              <Text style={styles.summaryLabel}>Ingresos</Text>
              <Text style={[styles.summaryValue, { color: theme.income }]}>
                {formatCurrency(summary.income)}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Ionicons name="arrow-down-circle" size={18} color={theme.expense} />
              <Text style={styles.summaryLabel}>Gastos</Text>
              <Text style={[styles.summaryValue, { color: theme.expense }]}>
                {formatCurrency(summary.expense)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.expense }]}
            onPress={() => router.push('/add?type=expense')}
          >
            <Ionicons name="remove" size={20} color="#fff" />
            <Text style={styles.actionText}>Gasto</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.income }]}
            onPress={() => router.push('/add?type=income')}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.actionText}>Ingreso</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Movimientos recientes</Text>
        <View style={{ minHeight: 2 }}>
          <TransactionList
            transactions={recent}
            refreshing={false}
            onRefresh={() => {}}
            onDelete={onDelete}
            emptyLabel="Aún no registras movimientos."
            scrollEnabled={false}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  balanceCard: {
    margin: 16,
    padding: 20,
    borderRadius: 18,
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
  },
  balanceLabel: { color: theme.textMuted, fontSize: 13 },
  balanceValue: { fontSize: 34, fontWeight: '800', marginTop: 6, marginBottom: 18 },
  summaryRow: { flexDirection: 'row', gap: 16 },
  summaryItem: { flex: 1, backgroundColor: theme.cardAlt, borderRadius: 12, padding: 12 },
  summaryLabel: { color: theme.textMuted, fontSize: 12, marginTop: 6 },
  summaryValue: { fontSize: 16, fontWeight: '700', marginTop: 2 },
  actions: { flexDirection: 'row', gap: 12, paddingHorizontal: 16 },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 12,
  },
  actionText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  sectionTitle: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 4,
    marginLeft: 16,
  },
});
