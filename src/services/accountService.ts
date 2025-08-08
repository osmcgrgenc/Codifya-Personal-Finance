import { supabase } from '@/lib/supabase';
import { Account, CreateAccountData } from '@/types/account';

/**
 * Account Service - Handles all account-related data operations
 * Follows Single Responsibility Principle - only manages account data
 */
export class AccountService {
  /**
   * Get all accounts for a user (client-side)
   */
  static async getUserAccounts(userId: string): Promise<Account[]> {
    const { data, error } = await supabase
      .from('accounts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    console.log({data,userId});
    if (error) {
      throw new Error(`Failed to fetch accounts: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Get a single account by ID (client-side)
   */
  static async getAccountById(accountId: string, userId: string): Promise<Account | null> {
    const { data, error } = await supabase
      .from('accounts')
      .select('*')
      .eq('id', accountId)
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null; // Account not found
      }
      throw new Error(`Failed to fetch account: ${error.message}`);
    }

    return data;
  }

  /**
   * Create a new account (client-side)
   */
  static async createAccount(accountData: CreateAccountData): Promise<Account> {
    const { data, error } = await supabase
      .from('accounts')
      .insert(accountData)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create account: ${error.message}`);
    }

    return data;
  }

  /**
   * Update an existing account (client-side)
   */
  static async updateAccount(accountId: string, accountData: Partial<CreateAccountData>, userId: string): Promise<Account> {
    const { data, error } = await supabase
      .from('accounts')
      .update(accountData)
      .eq('id', accountId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update account: ${error.message}`);
    }

    return data;
  }

  /**
   * Delete an account (client-side)
   */
  static async deleteAccount(accountId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('accounts')
      .delete()
      .eq('id', accountId)
      .eq('user_id', userId);

    if (error) {
      throw new Error(`Failed to delete account: ${error.message}`);
    }
  }

  /**
   * Calculate total balance for user accounts
   */
  static calculateTotalBalance(accounts: Account[]): number {
    return accounts.reduce((sum, account) => sum + account.balance, 0);
  }

  /**
   * Calculate total debt from credit card accounts
   */
  static calculateTotalDebt(accounts: Account[]): number {
    return accounts
      .filter(account => account.type === 'credit_card')
      .reduce((sum, account) => sum + account.balance, 0);
  }
}