export type TransactionType = 'income' | 'expense' | 'transfer' | 'salary';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description?: string;
  date: string;
  account_id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateTransactionData {
  type: TransactionType;
  amount: number;
  description?: string;
  date: string;
  account_id: string;
}

export interface UpdateTransactionData {
  type?: TransactionType;
  amount?: number;
  description?: string;
  date?: string;
  account_id?: string;
}