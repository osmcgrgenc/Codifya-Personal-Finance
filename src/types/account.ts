export type AccountType = 'wallet' | 'bank' | 'credit_card' | 'multinet';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateAccountData {
  name: string;
  type: AccountType;
  balance: number;
}

export interface UpdateAccountData {
  name?: string;
  type?: AccountType;
  balance?: number;
} 