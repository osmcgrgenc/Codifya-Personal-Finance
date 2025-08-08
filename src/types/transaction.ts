/**
 * Transaction type definitions
 * Follows Interface Segregation Principle - specific interfaces for different use cases
 */

export type TransactionType = 'income' | 'expense' | 'transfer' | 'salary';

export interface Transaction {
  id: string;
  user_id: string;
  account_id: string;
  type: TransactionType;
  amount: number;
  description: string;
  category?: string;
  date: string;
  created_at: string;
  updated_at: string;
}

export interface CreateTransactionData {
  user_id: string;
  account_id: string;
  type: TransactionType;
  amount: number;
  description: string;
  category?: string;
  date: string;
}

export interface UpdateTransactionData {
  account_id?: string;
  type?: TransactionType;
  amount?: number;
  description?: string;
  category?: string;
  date?: string;
}

export interface TransactionFormProps {
  transaction?: Transaction;
  onSuccess?: (transaction: Transaction) => void;
  onCancel?: () => void;
  defaultAccountId?: string;
}

export interface TransactionCardProps {
  transaction: Transaction;
  onClick?: (transaction: Transaction) => void;
  showActions?: boolean;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transaction: Transaction) => void;
}

export interface TransactionListProps {
  transactions: Transaction[];
  showActions?: boolean;
  className?: string;
  emptyMessage?: string;
  loading?: boolean;
  onTransactionClick?: (transaction: Transaction) => void;
  onTransactionEdit?: (transaction: Transaction) => void;
  onTransactionDelete?: (transaction: Transaction) => void;
}

export interface MonthlyStatsProps {
  totalIncome: number;
  totalExpenses: number;
  netAmount: number;
  currency?: string;
}