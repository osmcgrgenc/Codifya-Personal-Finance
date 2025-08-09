import { supabase } from '@/lib/supabase';
import { 
  RecurringTransaction, 
  CreateRecurringTransactionData, 
  UpdateRecurringTransactionData,
  RecurringTransactionLog,
  ProcessRecurringTransactionsResult
} from '@/types/recurringTransaction';

/**
 * Recurring Transaction Service - Handles all recurring transaction-related data operations
 * Follows Single Responsibility Principle - only manages recurring transaction data
 * Enhanced with better error handling, validation, caching, and performance optimizations
 */
export class RecurringTransactionService {
  private static cache = new Map<string, RecurringTransaction[]>();
  private static cacheExpiry = new Map<string, number>();
  private static readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  /**
   * Validates user ID
   */
  private static validateUserId(userId: string): void {
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('Valid user ID is required');
    }
  }

  /**
   * Validates recurring transaction ID
   */
  private static validateRecurringTransactionId(id: string): void {
    if (!id || typeof id !== 'string' || id.trim().length === 0) {
      throw new Error('Valid recurring transaction ID is required');
    }
  }

  /**
   * Validates create recurring transaction data
   */
  private static validateCreateRecurringTransactionData(data: CreateRecurringTransactionData): void {
    if (!data.title || data.title.trim().length === 0) {
      throw new Error('Recurring transaction title is required');
    }
    if (!data.amount || data.amount <= 0) {
      throw new Error('Recurring transaction amount must be greater than 0');
    }
    if (!data.start_date) {
      throw new Error('Start date is required');
    }
    if (!data.frequency) {
      throw new Error('Frequency is required');
    }
    if (!data.type) {
      throw new Error('Type is required');
    }
    if (!data.account_id) {
      throw new Error('Account ID is required');
    }
    if (!data.user_id) {
      throw new Error('User ID is required');
    }

    // Validate date format
    const startDate = new Date(data.start_date);
    if (isNaN(startDate.getTime())) {
      throw new Error('Invalid start date format');
    }

    if (data.end_date) {
      const endDate = new Date(data.end_date);
      if (isNaN(endDate.getTime())) {
        throw new Error('Invalid end date format');
      }
      if (endDate <= startDate) {
        throw new Error('End date must be after start date');
      }
    }
  }

  /**
   * Validates update recurring transaction data
   */
  private static validateUpdateRecurringTransactionData(updates: UpdateRecurringTransactionData): void {
    if (updates.title !== undefined && (!updates.title || updates.title.trim().length === 0)) {
      throw new Error('Recurring transaction title cannot be empty');
    }
    if (updates.amount !== undefined && updates.amount <= 0) {
      throw new Error('Recurring transaction amount must be greater than 0');
    }
    if (updates.start_date) {
      const startDate = new Date(updates.start_date);
      if (isNaN(startDate.getTime())) {
        throw new Error('Invalid start date format');
      }
    }
    if (updates.end_date) {
      const endDate = new Date(updates.end_date);
      if (isNaN(endDate.getTime())) {
        throw new Error('Invalid end date format');
      }
    }
  }

  /**
   * Calculate next execution date based on frequency
   */
  private static calculateNextExecutionDate(currentDate: string, frequency: string): string {
    const date = new Date(currentDate);
    
    switch (frequency) {
      case 'DAILY':
        date.setDate(date.getDate() + 1);
        break;
      case 'WEEKLY':
        date.setDate(date.getDate() + 7);
        break;
      case 'MONTHLY':
        date.setMonth(date.getMonth() + 1);
        break;
      case 'YEARLY':
        date.setFullYear(date.getFullYear() + 1);
        break;
      default:
        date.setMonth(date.getMonth() + 1); // Default to monthly
    }
    
    return date.toISOString().split('T')[0];
  }

  /**
   * Clear cache for a specific user
   */
  private static clearUserCache(userId: string): void {
    this.cache.delete(userId);
    this.cacheExpiry.delete(userId);
  }

  /**
   * Check if cache is valid for a user
   */
  private static isCacheValid(userId: string): boolean {
    const expiry = this.cacheExpiry.get(userId);
    return expiry ? Date.now() < expiry : false;
  }

  /**
   * Get all recurring transactions for a user with caching
   * @param userId - User ID
   * @returns Promise<RecurringTransaction[]>
   */
  static async getRecurringTransactions(userId: string): Promise<RecurringTransaction[]> {
    try {
      this.validateUserId(userId);

      // Check cache first
      if (this.isCacheValid(userId)) {
        const cached = this.cache.get(userId);
        if (cached) {
          return cached;
        }
      }

      const { data, error } = await supabase
        .from('recurring_transactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to fetch recurring transactions: ${error.message}`);
      }

      const recurringTransactions = data || [];

      // Update cache
      this.cache.set(userId, recurringTransactions);
      this.cacheExpiry.set(userId, Date.now() + this.CACHE_DURATION);

      return recurringTransactions;
    } catch (error) {
      console.error('Error in getRecurringTransactions:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred');
    }
  }

  /**
   * Get active recurring transactions for a user
   * @param userId - User ID
   * @returns Promise<RecurringTransaction[]>
   */
  static async getActiveRecurringTransactions(userId: string): Promise<RecurringTransaction[]> {
    try {
      this.validateUserId(userId);

      const { data, error } = await supabase
        .from('recurring_transactions')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('next_execution_date', { ascending: true });

      if (error) {
        throw new Error(`Failed to fetch active recurring transactions: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('Error in getActiveRecurringTransactions:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred');
    }
  }

  /**
   * Get a single recurring transaction by ID
   * @param id - Recurring transaction ID
   * @param userId - User ID for security
   * @returns Promise<RecurringTransaction | null>
   */
  static async getRecurringTransactionById(id: string, userId: string): Promise<RecurringTransaction | null> {
    try {
      this.validateRecurringTransactionId(id);
      this.validateUserId(userId);

      const { data, error } = await supabase
        .from('recurring_transactions')
        .select('*')
        .eq('id', id)
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // Not found
        }
        throw new Error(`Failed to fetch recurring transaction: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('Error in getRecurringTransactionById:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred');
    }
  }

  /**
   * Create a new recurring transaction
   * @param data - Recurring transaction data
   * @returns Promise<RecurringTransaction>
   */
  static async createRecurringTransaction(data: CreateRecurringTransactionData): Promise<RecurringTransaction> {
    try {
      this.validateCreateRecurringTransactionData(data);

      const nextExecutionDate = this.calculateNextExecutionDate(data.start_date, data.frequency);

      const { data: newRecurringTransaction, error } = await supabase
        .from('recurring_transactions')
        .insert([{
          ...data,
          next_execution_date: nextExecutionDate,
          is_active: true
        }])
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to create recurring transaction: ${error.message}`);
      }

      // Clear cache
      this.clearUserCache(data.user_id);

      return newRecurringTransaction;
    } catch (error) {
      console.error('Error in createRecurringTransaction:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred');
    }
  }

  /**
   * Update a recurring transaction
   * @param id - Recurring transaction ID
   * @param updates - Update data
   * @param userId - User ID for security
   * @returns Promise<RecurringTransaction>
   */
  static async updateRecurringTransaction(
    id: string, 
    updates: UpdateRecurringTransactionData, 
    userId: string
  ): Promise<RecurringTransaction> {
    try {
      this.validateRecurringTransactionId(id);
      this.validateUserId(userId);
      this.validateUpdateRecurringTransactionData(updates);

      // If start_date or frequency is updated, recalculate next_execution_date
      let updateData: UpdateRecurringTransactionData & { next_execution_date?: string };
      if (updates.start_date || updates.frequency) {
        const current = await this.getRecurringTransactionById(id, userId);
        if (!current) {
          throw new Error('Recurring transaction not found');
        }
        
        const startDate = updates.start_date || current.start_date;
        const frequency = updates.frequency || current.frequency;
        updateData = {
          ...updates,
          next_execution_date: this.calculateNextExecutionDate(startDate, frequency)
        };
      } else {
        updateData = { ...updates };
      }

      const { data, error } = await supabase
        .from('recurring_transactions')
        .update(updateData)
        .eq('id', id)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to update recurring transaction: ${error.message}`);
      }

      // Clear cache
      this.clearUserCache(userId);

      return data;
    } catch (error) {
      console.error('Error in updateRecurringTransaction:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred');
    }
  }

  /**
   * Delete a recurring transaction
   * @param id - Recurring transaction ID
   * @param userId - User ID for security
   * @returns Promise<void>
   */
  static async deleteRecurringTransaction(id: string, userId: string): Promise<void> {
    try {
      this.validateRecurringTransactionId(id);
      this.validateUserId(userId);

      const { error } = await supabase
        .from('recurring_transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (error) {
        throw new Error(`Failed to delete recurring transaction: ${error.message}`);
      }

      // Clear cache
      this.clearUserCache(userId);
    } catch (error) {
      console.error('Error in deleteRecurringTransaction:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred');
    }
  }

  /**
   * Execute a recurring transaction manually (create transaction immediately)
   * @param id - Recurring transaction ID
   * @param userId - User ID for security
   * @returns Promise<void>
   */
  static async executeRecurringTransactionNow(id: string, userId: string): Promise<void> {
    try {
      this.validateRecurringTransactionId(id);
      this.validateUserId(userId);

      const { data, error } = await supabase.rpc('process_single_recurring_transaction', {
        recurring_transaction_id: id,
        execution_date: new Date().toISOString().split('T')[0]
      });

      if (error) {
        throw new Error(`Failed to execute recurring transaction: ${error.message}`);
      }

      // Clear cache
      this.clearUserCache(userId);
    } catch (error) {
      console.error('Error in executeRecurringTransactionNow:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred');
    }
  }

  /**
   * Process all recurring transactions (usually called by cron job)
   * @returns Promise<ProcessRecurringTransactionsResult>
   */
  static async processAllRecurringTransactions(): Promise<ProcessRecurringTransactionsResult> {
    try {
      const { data, error } = await supabase.rpc('process_recurring_transactions');

      if (error) {
        throw new Error(`Failed to process recurring transactions: ${error.message}`);
      }

      return data[0] || { processed_count: 0, failed_count: 0 };
    } catch (error) {
      console.error('Error in processAllRecurringTransactions:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred');
    }
  }

  /**
   * Get recurring transaction logs
   * @param recurringTransactionId - Recurring transaction ID
   * @param userId - User ID for security
   * @returns Promise<RecurringTransactionLog[]>
   */
  static async getRecurringTransactionLogs(
    recurringTransactionId: string, 
    userId: string
  ): Promise<RecurringTransactionLog[]> {
    try {
      this.validateRecurringTransactionId(recurringTransactionId);
      this.validateUserId(userId);

      // First verify the recurring transaction belongs to the user
      const recurringTransaction = await this.getRecurringTransactionById(recurringTransactionId, userId);
      if (!recurringTransaction) {
        throw new Error('Recurring transaction not found');
      }

      const { data, error } = await supabase
        .from('recurring_transaction_logs')
        .select('*')
        .eq('recurring_transaction_id', recurringTransactionId)
        .order('execution_date', { ascending: false });

      if (error) {
        throw new Error(`Failed to fetch recurring transaction logs: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('Error in getRecurringTransactionLogs:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred');
    }
  }

  /**
   * Get upcoming recurring transactions (next 30 days)
   * @param userId - User ID
   * @returns Promise<RecurringTransaction[]>
   */
  static async getUpcomingRecurringTransactions(userId: string): Promise<RecurringTransaction[]> {
    try {
      this.validateUserId(userId);

      const today = new Date().toISOString().split('T')[0];
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
      const endDate = thirtyDaysFromNow.toISOString().split('T')[0];

      const { data, error } = await supabase
        .from('recurring_transactions')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .gte('next_execution_date', today)
        .lte('next_execution_date', endDate)
        .order('next_execution_date', { ascending: true });

      if (error) {
        throw new Error(`Failed to fetch upcoming recurring transactions: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('Error in getUpcomingRecurringTransactions:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred');
    }
  }

  /**
   * Get recurring transaction statistics
   * @param userId - User ID
   * @returns Promise<{totalActive: number, totalMonthlyIncome: number, totalMonthlyExpenses: number}>
   */
  static async getRecurringTransactionStats(userId: string): Promise<{
    totalActive: number;
    totalMonthlyIncome: number;
    totalMonthlyExpenses: number;
  }> {
    try {
      this.validateUserId(userId);

      const activeTransactions = await this.getActiveRecurringTransactions(userId);
      
      let totalMonthlyIncome = 0;
      let totalMonthlyExpenses = 0;

      activeTransactions.forEach(transaction => {
        const monthlyAmount = this.convertToMonthlyAmount(transaction.amount, transaction.frequency);
        
        if (transaction.type === 'INCOME' || transaction.type === 'SALARY') {
          totalMonthlyIncome += monthlyAmount;
        } else {
          totalMonthlyExpenses += monthlyAmount;
        }
      });

      return {
        totalActive: activeTransactions.length,
        totalMonthlyIncome,
        totalMonthlyExpenses
      };
    } catch (error) {
      console.error('Error in getRecurringTransactionStats:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred');
    }
  }

  /**
   * Convert amount to monthly equivalent based on frequency
   */
  private static convertToMonthlyAmount(amount: number, frequency: string): number {
    switch (frequency) {
      case 'DAILY':
        return amount * 30; // Approximate
      case 'WEEKLY':
        return amount * 4.33; // Approximate weeks per month
      case 'MONTHLY':
        return amount;
      case 'YEARLY':
        return amount / 12;
      default:
        return amount;
    }
  }
}