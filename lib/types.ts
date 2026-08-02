export type TransactionType = 'income' | 'expense';

export type Category = {
  id: string;
  user_id: string;
  name: string;
  type: TransactionType;
  color: string;
  icon: string;
  created_at: string;
};

export type Transaction = {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number;
  category_id: string | null;
  description: string | null;
  occurred_on: string;
  created_at: string;
  category?: Category | null;
};

export type NewTransaction = {
  type: TransactionType;
  amount: number;
  category_id: string | null;
  description: string | null;
  occurred_on: string;
};
