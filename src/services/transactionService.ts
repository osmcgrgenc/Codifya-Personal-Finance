import { supabase } from '@/lib/supabase';
import { Transaction } from '@/types/transaction';

/**
 * Transaction Service - Handles all transaction-related data operations
 * Follows Single Responsibility Principle - only manages transaction data
 */
export class TransactionService {
  /**
   * Get all transactions for a user (client-side)
   */
  static async getUserTransactions(userId: string): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch user transactions: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Get recent transactions for a user (client-side)
   */
  static async getRecentTransactions(userId: string, limit: number = 5): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(`Failed to fetch recent transactions: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Get monthly transactions for calculations (client-side)
   */
  static async getMonthlyTransactions(userId: string, year: number, month: number): Promise<Transaction[]> {
    const monthStart = new Date(year, month - 1, 1).toISOString().split('T')[0];
    const monthEnd = new Date(year, month, 0).toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .gte('date', monthStart)
      .lte('date', monthEnd);

    if (error) {
      throw new Error(`Failed to fetch monthly transactions: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Get current month transactions (server-side)
   */
  static async getCurrentMonthTransactions(userId: string): Promise<Transaction[]> {
    const now = new Date();
    return this.getMonthlyTransactions(userId, now.getFullYear(), now.getMonth() + 1);
  }

  /**
   * Calculate monthly expenses from transactions
   */
  static calculateMonthlyExpenses(transactions: Transaction[]): number {
    return transactions
      .filter(tx => tx.type === 'expense' || tx.type === 'transfer')
      .reduce((sum, tx) => sum + tx.amount, 0);
  }

  /**
   * Calculate monthly income from transactions
   */
  static calculateMonthlyIncome(transactions: Transaction[]): number {
    return transactions
      .filter(tx => tx.type === 'income' || tx.type === 'salary')
      .reduce((sum, tx) => sum + tx.amount, 0);
  }

  /**
   * Create a new transaction (client-side)
   */
  static async createTransaction(transactionData: Omit<Transaction, 'id' | 'created_at' | 'updated_at'>): Promise<Transaction> {
    const { data, error } = await supabase
      .from('transactions')
      .insert(transactionData)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create transaction: ${error.message}`);
    }

    return data;
  }

  /**
   * Update an existing transaction (client-side)
   */
  static async updateTransaction(
    transactionId: string, 
    transactionData: Partial<Omit<Transaction, 'id' | 'created_at' | 'updated_at'>>,
    userId: string
  ): Promise<Transaction> {
    const { data, error } = await supabase
      .from('transactions')
      .update(transactionData)
      .eq('id', transactionId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update transaction: ${error.message}`);
    }

    return data;
  }

  /**
   * Delete a transaction (client-side)
   */
  static async deleteTransaction(transactionId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', transactionId)
      .eq('user_id', userId);

    if (error) {
      throw new Error(`Failed to delete transaction: ${error.message}`);
    }
  }
}