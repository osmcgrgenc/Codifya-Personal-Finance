import { supabase } from '@/lib/supabase';
import { Transaction, CreateTransactionData, UpdateTransactionData } from '@/types/transaction';

/**
 * Transaction Service - Handles all transaction-related data operations
 * Follows Single Responsibility Principle - only manages transaction data
 * Enhanced with better error handling, validation, caching, and performance optimizations
 */
export class TransactionService {
  // Cache for frequently accessed data
  private static transactionsCache = new Map<string, { data: Transaction[]; timestamp: number }>();
  private static recentTransactionsCache = new Map<string, { data: Transaction[]; timestamp: number }>();
  private static readonly CACHE_TTL = 3 * 60 * 1000; // 3 minutes for transactions (more frequent updates)

  /**
   * Validates user ID input
   */
  private static validateUserId(userId: string): void {
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('Valid user ID is required');
    }
  }

  /**
   * Validates transaction ID input
   */
  private static validateTransactionId(transactionId: string): void {
    if (!transactionId || typeof transactionId !== 'string' || transactionId.trim().length === 0) {
      throw new Error('Valid transaction ID is required');
    }
  }

  /**
   * Validates transaction creation data
   */
  private static validateCreateTransactionData(transactionData: CreateTransactionData): void {
    this.validateUserId(transactionData.user_id);
    
    if (!transactionData.account_id || transactionData.account_id.trim().length === 0) {
      throw new Error('Account ID is required');
    }
    if (!transactionData.type || !['income', 'expense', 'transfer', 'salary'].includes(transactionData.type)) {
      throw new Error('Valid transaction type is required');
    }
    if (typeof transactionData.amount !== 'number' || isNaN(transactionData.amount) || transactionData.amount <= 0) {
      throw new Error('Valid positive amount is required');
    }
    if (!transactionData.description || transactionData.description.trim().length === 0) {
      throw new Error('Transaction description is required');
    }
    if (!transactionData.date || isNaN(Date.parse(transactionData.date))) {
      throw new Error('Valid transaction date is required');
    }
  }

  /**
   * Validates transaction update data
   */
  private static validateUpdateTransactionData(updates: UpdateTransactionData): void {
    if (updates.account_id !== undefined && (!updates.account_id || updates.account_id.trim().length === 0)) {
      throw new Error('Account ID cannot be empty');
    }
    if (updates.type !== undefined && !['income', 'expense', 'transfer', 'salary'].includes(updates.type)) {
      throw new Error('Invalid transaction type');
    }
    if (updates.amount !== undefined && (typeof updates.amount !== 'number' || isNaN(updates.amount) || updates.amount <= 0)) {
      throw new Error('Invalid amount - must be a positive number');
    }
    if (updates.description !== undefined && (!updates.description || updates.description.trim().length === 0)) {
      throw new Error('Transaction description cannot be empty');
    }
    if (updates.date !== undefined && (!updates.date || isNaN(Date.parse(updates.date)))) {
      throw new Error('Invalid transaction date');
    }
  }

  /**
   * Clears cache for a specific user
   */
  private static clearUserCache(userId: string): void {
    this.transactionsCache.delete(userId);
    this.recentTransactionsCache.delete(userId);
  }

  /**
   * Get all transactions for a user with caching support
   */
  static async getUserTransactions(userId: string, useCache: boolean = true): Promise<Transaction[]> {
    try {
      this.validateUserId(userId);

      // Check cache first
      if (useCache) {
        const cached = this.transactionsCache.get(userId);
        if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
          return cached.data;
        }
      }

      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false });

      if (error) {
        throw new Error(`Failed to fetch transactions: ${error.message}`);
      }

      const transactions = data || [];
      
      // Update cache
      if (useCache) {
        this.transactionsCache.set(userId, { data: transactions, timestamp: Date.now() });
      }

      return transactions;
    } catch (error) {
      console.error('TransactionService.getUserTransactions error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while fetching transactions');
    }
  }

  /**
   * Get recent transactions for a user with caching
   */
  static async getRecentTransactions(userId: string, limit: number = 10): Promise<Transaction[]> {
    try {
      this.validateUserId(userId);
      
      if (limit <= 0 || limit > 100) {
        throw new Error('Limit must be between 1 and 100');
      }

      const cacheKey = `${userId}_${limit}`;
      
      // Check cache first
      const cached = this.recentTransactionsCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
        return cached.data;
      }

      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        throw new Error(`Failed to fetch recent transactions: ${error.message}`);
      }

      const transactions = data || [];
      
      // Update cache
      this.recentTransactionsCache.set(cacheKey, { data: transactions, timestamp: Date.now() });

      return transactions;
    } catch (error) {
      console.error('TransactionService.getRecentTransactions error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while fetching recent transactions');
    }
  }

  /**
   * Get transactions for a specific month with validation
   */
  static async getMonthlyTransactions(userId: string, year: number, month: number): Promise<Transaction[]> {
    try {
      this.validateUserId(userId);
      
      if (!Number.isInteger(year) || year < 1900 || year > 2100) {
        throw new Error('Invalid year - must be between 1900 and 2100');
      }
      if (!Number.isInteger(month) || month < 1 || month > 12) {
        throw new Error('Invalid month - must be between 1 and 12');
      }

      const startDate = new Date(year, month - 1, 1).toISOString();
      const endDate = new Date(year, month, 0, 23, 59, 59).toISOString();

      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: false });

      if (error) {
        throw new Error(`Failed to fetch monthly transactions: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('TransactionService.getMonthlyTransactions error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while fetching monthly transactions');
    }
  }

  /**
   * Get transaction by ID with validation
   */
  static async getTransactionById(id: string, userId: string): Promise<Transaction | null> {
    try {
      this.validateTransactionId(id);
      this.validateUserId(userId);

      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('id', id)
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // Transaction not found
        }
        throw new Error(`Failed to fetch transaction: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('TransactionService.getTransactionById error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while fetching transaction');
    }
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
   * Create a new transaction with validation
   */
  static async createTransaction(transactionData: CreateTransactionData): Promise<Transaction> {
    try {
      this.validateCreateTransactionData(transactionData);

      const { data, error } = await supabase
        .from('transactions')
        .insert([{
          ...transactionData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to create transaction: ${error.message}`);
      }

      // Clear cache for this user
      this.clearUserCache(transactionData.user_id);

      return data;
    } catch (error) {
      console.error('TransactionService.createTransaction error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while creating transaction');
    }
  }

  /**
   * Update an existing transaction with validation
   */
  static async updateTransaction(id: string, updates: UpdateTransactionData, userId: string): Promise<Transaction> {
    try {
      this.validateTransactionId(id);
      this.validateUserId(userId);
      this.validateUpdateTransactionData(updates);

      // Check if transaction exists and belongs to user
      const existingTransaction = await this.getTransactionById(id, userId);
      if (!existingTransaction) {
        throw new Error('Transaction not found or access denied');
      }

      const { data, error } = await supabase
        .from('transactions')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to update transaction: ${error.message}`);
      }

      // Clear cache for this user
      this.clearUserCache(userId);

      return data;
    } catch (error) {
      console.error('TransactionService.updateTransaction error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while updating transaction');
    }
  }

  /**
   * Delete a transaction with validation
   */
  static async deleteTransaction(id: string, userId: string): Promise<void> {
    try {
      this.validateTransactionId(id);
      this.validateUserId(userId);

      // Check if transaction exists and belongs to user
      const existingTransaction = await this.getTransactionById(id, userId);
      if (!existingTransaction) {
        throw new Error('Transaction not found or access denied');
      }

      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (error) {
        throw new Error(`Failed to delete transaction: ${error.message}`);
      }

      // Clear cache for this user
      this.clearUserCache(userId);
    } catch (error) {
      console.error('TransactionService.deleteTransaction error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while deleting transaction');
    }
  }

  /**
   * Calculate monthly expenses with caching
   */
  static async getMonthlyExpenses(userId: string, year: number, month: number): Promise<number> {
    try {
      const transactions = await this.getMonthlyTransactions(userId, year, month);
      return transactions
        .filter(transaction => transaction.type === 'expense')
        .reduce((total, transaction) => total + transaction.amount, 0);
    } catch (error) {
      console.error('TransactionService.getMonthlyExpenses error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while calculating monthly expenses');
    }
  }

  /**
   * Calculate monthly income with caching
   */
  static async getMonthlyIncome(userId: string, year: number, month: number): Promise<number> {
    try {
      const transactions = await this.getMonthlyTransactions(userId, year, month);
      return transactions
        .filter(transaction => transaction.type === 'income' || transaction.type === 'salary')
        .reduce((total, transaction) => total + transaction.amount, 0);
    } catch (error) {
      console.error('TransactionService.getMonthlyIncome error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while calculating monthly income');
    }
  }

  /**
   * Get transaction statistics for a user
   */
  static async getTransactionStats(userId: string): Promise<{
    totalTransactions: number;
    totalIncome: number;
    totalExpenses: number;
    totalTransfers: number;
    netAmount: number;
    transactionsByType: Record<string, number>;
    averageTransactionAmount: number;
  }> {
    try {
      const transactions = await this.getUserTransactions(userId);
      
      const totalIncome = transactions
        .filter(t => t.type === 'income' || t.type === 'salary')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const totalExpenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const totalTransfers = transactions
        .filter(t => t.type === 'transfer')
        .reduce((sum, t) => sum + t.amount, 0);

      const transactionsByType = transactions.reduce((acc, transaction) => {
        acc[transaction.type] = (acc[transaction.type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);
      const averageTransactionAmount = transactions.length > 0 ? totalAmount / transactions.length : 0;

      return {
        totalTransactions: transactions.length,
        totalIncome,
        totalExpenses,
        totalTransfers,
        netAmount: totalIncome - totalExpenses,
        transactionsByType,
        averageTransactionAmount
      };
    } catch (error) {
      console.error('TransactionService.getTransactionStats error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while calculating transaction statistics');
    }
  }

  /**
   * Clear all cache (useful for logout or data refresh)
   */
  static clearAllCache(): void {
    this.transactionsCache.clear();
    this.recentTransactionsCache.clear();
  }
}