import { supabase } from './supabase';
import type { Category, NewTransaction, Transaction, TransactionType } from './types';

const DEFAULT_CATEGORIES: Array<Pick<Category, 'name' | 'type' | 'color' | 'icon'>> = [
  { name: 'Comida', type: 'expense', color: '#F97316', icon: 'fast-food' },
  { name: 'Transporte', type: 'expense', color: '#3B82F6', icon: 'car' },
  { name: 'Vivienda', type: 'expense', color: '#8B5CF6', icon: 'home' },
  { name: 'Servicios', type: 'expense', color: '#06B6D4', icon: 'flash' },
  { name: 'Salud', type: 'expense', color: '#EF4444', icon: 'medkit' },
  { name: 'Entretenimiento', type: 'expense', color: '#EC4899', icon: 'game-controller' },
  { name: 'Compras', type: 'expense', color: '#F59E0B', icon: 'bag' },
  { name: 'Otros gastos', type: 'expense', color: '#64748B', icon: 'ellipsis-horizontal' },
  { name: 'Salario', type: 'income', color: '#22C55E', icon: 'cash' },
  { name: 'Freelance', type: 'income', color: '#14B8A6', icon: 'laptop' },
  { name: 'Inversiones', type: 'income', color: '#10B981', icon: 'trending-up' },
  { name: 'Otros ingresos', type: 'income', color: '#84CC16', icon: 'ellipsis-horizontal' },
];

export async function ensureDefaultCategories(userId: string): Promise<void> {
  const { count, error: countError } = await supabase
    .from('categories')
    .select('id', { count: 'exact', head: true });

  if (countError) throw countError;
  if (count && count > 0) return;

  const { error } = await supabase
    .from('categories')
    .insert(DEFAULT_CATEGORIES.map((c) => ({ ...c, user_id: userId })));

  if (error) throw error;
}

export async function fetchCategories(type?: TransactionType): Promise<Category[]> {
  let query = supabase.from('categories').select('*').order('name', { ascending: true });
  if (type) query = query.eq('type', type);
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function fetchTransactions(type?: TransactionType): Promise<Transaction[]> {
  let query = supabase
    .from('transactions')
    .select('*, category:categories(*)')
    .order('occurred_on', { ascending: false })
    .order('created_at', { ascending: false });

  if (type) query = query.eq('type', type);

  const { data, error } = await query;
  if (error) throw error;
  return (data as unknown as Transaction[]) ?? [];
}

export async function addTransaction(userId: string, input: NewTransaction): Promise<Transaction> {
  const { data, error } = await supabase
    .from('transactions')
    .insert({ ...input, user_id: userId })
    .select('*, category:categories(*)')
    .single();

  if (error) throw error;
  return data as unknown as Transaction;
}

export async function deleteTransaction(id: string): Promise<void> {
  const { error } = await supabase.from('transactions').delete().eq('id', id);
  if (error) throw error;
}

export type Summary = {
  income: number;
  expense: number;
  balance: number;
};

export function summarize(transactions: Transaction[]): Summary {
  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const expense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);
  return { income, expense, balance: income - expense };
}
