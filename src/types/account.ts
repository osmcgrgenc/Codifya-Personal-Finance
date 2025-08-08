/**
 * Account type definitions
 * Follows Interface Segregation Principle - specific interfaces for different use cases
 */

export type AccountType = 'wallet' | 'bank' | 'credit_card' | 'multinet';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  user_id: string;
  currency?: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateAccountData {
  name: string;
  type: AccountType;
  balance: number;
  user_id: string;
  currency?: string;
  description?: string;
}

export interface UpdateAccountData {
  name?: string;
  type?: AccountType;
  balance?: number;
  currency?: string;
  description?: string;
}

export interface AccountFormProps {
  account?: Account;
  onSuccess?: (account: Account) => void;
  onCancel?: () => void;
}

export interface AccountCardProps {
  account: Account;
  onClick?: (account: Account) => void;
  showActions?: boolean;
  onEdit?: (account: Account) => void;
  onDelete?: (account: Account) => void;
}

export interface AccountListProps {
  accounts: Account[];
  showActions?: boolean;
  className?: string;
  loading?: boolean;
  onAccountClick?: (account: Account) => void;
  onAccountEdit?: (account: Account) => void;
  onAccountDelete?: (account: Account) => void;
}

export interface AccountSummaryProps {
  totalBalance: number;
  totalDebt: number;
  accountCount: number;
  currency?: string;
}