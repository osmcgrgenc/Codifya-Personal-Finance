import { supabase } from '@/lib/supabase';
import { Account, CreateAccountData, UpdateAccountData } from '@/types/account';

/**
 * Account Service - Handles all account-related data operations
 * Follows Single Responsibility Principle - only manages account data
 * Enhanced with better error handling, validation, and performance optimizations
 */
export class AccountService {
  // Cache for frequently accessed data
  private static accountsCache = new Map<string, { data: Account[]; timestamp: number }>();
  private static readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Validates user ID input
   */
  private static validateUserId(userId: string): void {
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('Valid user ID is required');
    }
  }

  /**
   * Validates account ID input
   */
  private static validateAccountId(accountId: string): void {
    if (!accountId || typeof accountId !== 'string' || accountId.trim().length === 0) {
      throw new Error('Valid account ID is required');
    }
  }

  /**
   * Clears cache for a specific user
   */
  private static clearUserCache(userId: string): void {
    this.accountsCache.delete(userId);
  }

  /**
   * Get all accounts for a user with caching support
   */
  static async getUserAccounts(userId: string, useCache: boolean = true): Promise<Account[]> {
    try {
      this.validateUserId(userId);

      // Check cache first
      if (useCache) {
        const cached = this.accountsCache.get(userId);
        if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
          return cached.data;
        }
      }

      const { data, error } = await supabase
        .from('accounts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to fetch accounts: ${error.message}`);
      }

      const accounts = data || [];
      
      // Update cache
      if (useCache) {
        this.accountsCache.set(userId, { data: accounts, timestamp: Date.now() });
      }

      return accounts;
    } catch (error) {
      console.error('AccountService.getUserAccounts error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while fetching accounts');
    }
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
   * Validates account creation data
   */
  private static validateCreateAccountData(accountData: CreateAccountData): void {
    if (!accountData.name || accountData.name.trim().length === 0) {
      throw new Error('Account name is required');
    }
    if (!accountData.type || !['wallet', 'bank', 'credit_card', 'multinet'].includes(accountData.type)) {
      throw new Error('Valid account type is required');
    }
    if (typeof accountData.balance !== 'number' || isNaN(accountData.balance)) {
      throw new Error('Valid balance amount is required');
    }
    this.validateUserId(accountData.user_id);
  }

  /**
   * Validates account update data
   */
  private static validateUpdateAccountData(updates: UpdateAccountData): void {
    if (updates.name !== undefined && (!updates.name || updates.name.trim().length === 0)) {
      throw new Error('Account name cannot be empty');
    }
    if (updates.type !== undefined && !['wallet', 'bank', 'credit_card', 'multinet'].includes(updates.type)) {
      throw new Error('Invalid account type');
    }
    if (updates.balance !== undefined && (typeof updates.balance !== 'number' || isNaN(updates.balance))) {
      throw new Error('Invalid balance amount');
    }
  }

  /**
   * Create a new account with validation
   */
  static async createAccount(accountData: CreateAccountData): Promise<Account> {
    try {
      this.validateCreateAccountData(accountData);

      const { data, error } = await supabase
        .from('accounts')
        .insert([{
          ...accountData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to create account: ${error.message}`);
      }

      // Clear cache for this user
      this.clearUserCache(accountData.user_id);

      return data;
    } catch (error) {
      console.error('AccountService.createAccount error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while creating account');
    }
  }

  /**
   * Update an existing account with validation
   */
  static async updateAccount(id: string, updates: UpdateAccountData): Promise<Account> {
    try {
      this.validateAccountId(id);
      this.validateUpdateAccountData(updates);

      const { data, error } = await supabase
        .from('accounts')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to update account: ${error.message}`);
      }

      // Clear cache for this user
      if (data?.user_id) {
        this.clearUserCache(data.user_id);
      }

      return data;
    } catch (error) {
      console.error('AccountService.updateAccount error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while updating account');
    }
  }

  /**
   * Delete an account with validation
   */
  static async deleteAccount(id: string, userId: string): Promise<void> {
    try {
      this.validateAccountId(id);
      this.validateUserId(userId);

      // Check if account exists and belongs to user
      const { data: existingAccount, error: fetchError } = await supabase
        .from('accounts')
        .select('id, user_id')
        .eq('id', id)
        .eq('user_id', userId)
        .single();

      if (fetchError || !existingAccount) {
        throw new Error('Account not found or access denied');
      }

      const { error } = await supabase
        .from('accounts')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (error) {
        throw new Error(`Failed to delete account: ${error.message}`);
      }

      // Clear cache for this user
      this.clearUserCache(userId);
    } catch (error) {
      console.error('AccountService.deleteAccount error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while deleting account');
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

  /**
   * Calculate total balance across all accounts with caching
   */
  static async getTotalBalance(userId: string): Promise<number> {
    try {
      const accounts = await this.getUserAccounts(userId);
      return accounts.reduce((total, account) => {
        // Only include positive balances for total balance calculation
        return total + Math.max(0, account.balance);
      }, 0);
    } catch (error) {
      console.error('AccountService.getTotalBalance error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while calculating total balance');
    }
  }

  /**
   * Calculate total debt (negative balances) with caching
   */
  static async getTotalDebt(userId: string): Promise<number> {
    try {
      const accounts = await this.getUserAccounts(userId);
      return accounts
        .filter(account => account.balance < 0)
        .reduce((total, account) => total + Math.abs(account.balance), 0);
    } catch (error) {
      console.error('AccountService.getTotalDebt error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while calculating total debt');
    }
  }

  /**
   * Get account statistics for a user
   */
  static async getAccountStats(userId: string): Promise<{
    totalAccounts: number;
    totalBalance: number;
    totalDebt: number;
    netWorth: number;
    accountsByType: Record<string, number>;
  }> {
    try {
      const accounts = await this.getUserAccounts(userId);
      
      const totalBalance = accounts.reduce((sum, acc) => sum + Math.max(0, acc.balance), 0);
      const totalDebt = accounts.reduce((sum, acc) => sum + Math.abs(Math.min(0, acc.balance)), 0);
      const accountsByType = accounts.reduce((acc, account) => {
        acc[account.type] = (acc[account.type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return {
        totalAccounts: accounts.length,
        totalBalance,
        totalDebt,
        netWorth: totalBalance - totalDebt,
        accountsByType
      };
    } catch (error) {
      console.error('AccountService.getAccountStats error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while calculating account statistics');
    }
  }

  /**
   * Clear all cache (useful for logout or data refresh)
   */
  static clearAllCache(): void {
    this.accountsCache.clear();
  }
}