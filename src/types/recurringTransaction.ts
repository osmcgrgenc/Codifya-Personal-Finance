/**
 * Recurring Transaction type definitions
 * Follows Interface Segregation Principle - specific interfaces for different use cases
 */

export type RecurringTransactionFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';

export type RecurringTransactionType = 'INCOME' | 'EXPENSE' | 'SUBSCRIPTION' | 'LOAN_PAYMENT' | 'SALARY';

export type RecurringTransactionLogStatus = 'SUCCESS' | 'FAILED' | 'SKIPPED';

export interface RecurringTransaction {
  id: string;
  title: string;
  amount: number;
  start_date: string;
  end_date?: string | null;
  frequency: RecurringTransactionFrequency;
  type: RecurringTransactionType;
  category?: string;
  description?: string;
  account_id: string;
  user_id: string;
  is_active: boolean;
  next_execution_date: string;
  created_at: string;
  updated_at: string;
}

export interface CreateRecurringTransactionData {
  title: string;
  amount: number;
  start_date: string;
  end_date?: string | null;
  frequency: RecurringTransactionFrequency;
  type: RecurringTransactionType;
  category?: string;
  description?: string;
  account_id: string;
  user_id: string;
}

export interface UpdateRecurringTransactionData {
  title?: string;
  amount?: number;
  start_date?: string;
  end_date?: string | null;
  frequency?: RecurringTransactionFrequency;
  type?: RecurringTransactionType;
  category?: string;
  description?: string;
  account_id?: string;
  is_active?: boolean;
}

export interface RecurringTransactionLog {
  id: string;
  recurring_transaction_id: string;
  transaction_id?: string | null;
  execution_date: string;
  status: RecurringTransactionLogStatus;
  error_message?: string | null;
  created_at: string;
}

export interface RecurringTransactionFormProps {
  recurringTransaction?: RecurringTransaction;
  onSuccess?: (recurringTransaction: RecurringTransaction) => void;
  onCancel?: () => void;
  defaultAccountId?: string;
}

export interface RecurringTransactionCardProps {
  recurringTransaction: RecurringTransaction;
  onClick?: (recurringTransaction: RecurringTransaction) => void;
  showActions?: boolean;
  onEdit?: (recurringTransaction: RecurringTransaction) => void;
  onDelete?: (recurringTransaction: RecurringTransaction) => void;
  onExecuteNow?: (recurringTransaction: RecurringTransaction) => void;
}

export interface RecurringTransactionListProps {
  recurringTransactions: RecurringTransaction[];
  showActions?: boolean;
  className?: string;
  emptyMessage?: string;
  loading?: boolean;
  onRecurringTransactionClick?: (recurringTransaction: RecurringTransaction) => void;
  onRecurringTransactionEdit?: (recurringTransaction: RecurringTransaction) => void;
  onRecurringTransactionDelete?: (recurringTransaction: RecurringTransaction) => void;
  onExecuteNow?: (recurringTransaction: RecurringTransaction) => void;
}

export interface RecurringTransactionStatsProps {
  totalMonthlyIncome: number;
  totalMonthlyExpenses: number;
  totalActiveRecurring: number;
  nextPayments: RecurringTransaction[];
  currency?: string;
}

export interface ProcessRecurringTransactionsResult {
  processed_count: number;
  failed_count: number;
}

// Helper types for form validation
export interface RecurringTransactionFormValues {
  title: string;
  amount: number;
  start_date: string;
  end_date?: string;
  frequency: RecurringTransactionFrequency;
  type: RecurringTransactionType;
  category?: string;
  description?: string;
  account_id: string;
}

// Frequency display options
export const FREQUENCY_OPTIONS = [
  { value: 'DAILY', label: 'Günlük', description: 'Her gün' },
  { value: 'WEEKLY', label: 'Haftalık', description: 'Her hafta' },
  { value: 'MONTHLY', label: 'Aylık', description: 'Her ay' },
  { value: 'YEARLY', label: 'Yıllık', description: 'Her yıl' }
] as const;

// Type display options
export const RECURRING_TYPE_OPTIONS = [
  { value: 'INCOME', label: 'Gelir', description: 'Düzenli gelir', icon: '💰' },
  { value: 'SALARY', label: 'Maaş', description: 'Aylık maaş', icon: '💼' },
  { value: 'EXPENSE', label: 'Gider', description: 'Düzenli gider', icon: '💸' },
  { value: 'SUBSCRIPTION', label: 'Abonelik', description: 'Aylık abonelik', icon: '📱' },
  { value: 'LOAN_PAYMENT', label: 'Kredi/Taksit', description: 'Kredi ödemesi', icon: '🏦' }
] as const;

// Status display options
export const LOG_STATUS_OPTIONS = [
  { value: 'SUCCESS', label: 'Başarılı', color: 'green' },
  { value: 'FAILED', label: 'Başarısız', color: 'red' },
  { value: 'SKIPPED', label: 'Atlandı', color: 'yellow' }
] as const;