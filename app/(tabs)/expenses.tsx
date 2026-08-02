import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { TransactionList } from '../../components/TransactionList';
import { deleteTransaction, fetchTransactions } from '../../lib/data';
import { theme } from '../../lib/theme';
import type { Transaction } from '../../lib/types';

export default function ExpensesScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const data = await fetchTransactions('expense');
    setTransactions(data);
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

  return (
    <View style={styles.container}>
      <TransactionList
        transactions={transactions}
        refreshing={refreshing}
        onRefresh={onRefresh}
        onDelete={onDelete}
        emptyLabel="No tienes gastos registrados."
      />
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.expense }]}
        onPress={() => router.push('/add?type=expense')}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
});
