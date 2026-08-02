import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { Transaction } from '../lib/types';
import { theme } from '../lib/theme';

function formatCurrency(amount: number) {
  return amount.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function TransactionList({
  transactions,
  refreshing,
  onRefresh,
  onDelete,
  emptyLabel,
  scrollEnabled = true,
}: {
  transactions: Transaction[];
  refreshing: boolean;
  onRefresh: () => void;
  onDelete: (id: string) => void;
  emptyLabel: string;
  scrollEnabled?: boolean;
}) {
  const confirmDelete = (id: string) => {
    Alert.alert('Eliminar', '¿Eliminar esta transacción?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => onDelete(id) },
    ]);
  };

  return (
    <FlatList
      data={transactions}
      keyExtractor={(item) => item.id}
      scrollEnabled={scrollEnabled}
      contentContainerStyle={transactions.length === 0 ? styles.emptyContainer : styles.list}
      refreshControl={
        scrollEnabled ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.accent} />
        ) : undefined
      }
      ListEmptyComponent={<Text style={styles.empty}>{emptyLabel}</Text>}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.row}
          onLongPress={() => confirmDelete(item.id)}
          activeOpacity={0.7}
        >
          <View
            style={[
              styles.iconWrap,
              { backgroundColor: (item.category?.color ?? theme.textMuted) + '30' },
            ]}
          >
            <Ionicons
              name={(item.category?.icon as any) ?? 'ellipsis-horizontal'}
              size={20}
              color={item.category?.color ?? theme.textMuted}
            />
          </View>
          <View style={styles.middle}>
            <Text style={styles.category}>{item.category?.name ?? 'Sin categoría'}</Text>
            {item.description ? <Text style={styles.description}>{item.description}</Text> : null}
            <Text style={styles.date}>{formatDate(item.occurred_on)}</Text>
          </View>
          <Text style={[styles.amount, { color: item.type === 'income' ? theme.income : theme.expense }]}>
            {item.type === 'income' ? '+' : '-'}
            {formatCurrency(item.amount)}
          </Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10 },
  emptyContainer: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  empty: { color: theme.textMuted, fontSize: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.card,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.border,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  middle: { flex: 1 },
  category: { color: theme.text, fontSize: 15, fontWeight: '600' },
  description: { color: theme.textMuted, fontSize: 13, marginTop: 2 },
  date: { color: theme.textMuted, fontSize: 11, marginTop: 4 },
  amount: { fontSize: 15, fontWeight: '700', marginLeft: 8 },
});
