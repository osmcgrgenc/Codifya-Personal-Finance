import { supabase } from '@/lib/supabase';
import { Reminder, CreateReminderData, UpdateReminderData } from '@/types/reminder';

/**
 * Reminder Service - Handles all reminder-related data operations
 * Follows Single Responsibility Principle - only manages reminder data
 * Enhanced with better error handling, validation, caching, and performance optimizations
 */

export class ReminderService {
  // Cache for frequently accessed data
  private static remindersCache = new Map<string, { data: Reminder[]; timestamp: number }>();
  private static upcomingRemindersCache = new Map<string, { data: Reminder[]; timestamp: number }>();
  private static readonly CACHE_TTL = 2 * 60 * 1000; // 2 minutes for reminders (frequent updates needed)

  /**
   * Validates user ID input
   */
  private static validateUserId(userId: string): void {
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('Valid user ID is required');
    }
  }

  /**
   * Validates reminder ID input
   */
  private static validateReminderId(reminderId: string): void {
    if (!reminderId || typeof reminderId !== 'string' || reminderId.trim().length === 0) {
      throw new Error('Valid reminder ID is required');
    }
  }

  /**
   * Validates reminder creation data
   */
  private static validateCreateReminderData(reminderData: CreateReminderData): void {
    this.validateUserId(reminderData.user_id);
    
    if (!reminderData.title || reminderData.title.trim().length === 0) {
      throw new Error('Reminder title is required');
    }
    if (!reminderData.type || !['subscription', 'salary', 'bill'].includes(reminderData.type)) {
      throw new Error('Valid reminder type is required');
    }
    if (typeof reminderData.amount !== 'number' || isNaN(reminderData.amount) || reminderData.amount <= 0) {
      throw new Error('Valid positive amount is required');
    }
    if (!reminderData.due_date || isNaN(Date.parse(reminderData.due_date))) {
      throw new Error('Valid due date is required');
    }
    if (typeof reminderData.recurring !== 'boolean') {
      throw new Error('Recurring field must be a boolean');
    }
  }

  /**
   * Validates reminder update data
   */
  private static validateUpdateReminderData(updates: UpdateReminderData): void {
    if (updates.title !== undefined && (!updates.title || updates.title.trim().length === 0)) {
      throw new Error('Reminder title cannot be empty');
    }
    if (updates.type !== undefined && !['subscription', 'salary', 'bill'].includes(updates.type)) {
      throw new Error('Invalid reminder type');
    }
    if (updates.amount !== undefined && (typeof updates.amount !== 'number' || isNaN(updates.amount) || updates.amount <= 0)) {
      throw new Error('Invalid amount - must be a positive number');
    }
    if (updates.due_date !== undefined && (!updates.due_date || isNaN(Date.parse(updates.due_date)))) {
      throw new Error('Invalid due date');
    }
    if (updates.recurring !== undefined && typeof updates.recurring !== 'boolean') {
      throw new Error('Recurring field must be a boolean');
    }
    if (updates.is_completed !== undefined && typeof updates.is_completed !== 'boolean') {
      throw new Error('Completed field must be a boolean');
    }
  }

  /**
   * Clears cache for a specific user
   */
  private static clearUserCache(userId: string): void {
    this.remindersCache.delete(userId);
    this.upcomingRemindersCache.delete(`${userId}_upcoming`);
  }

  /**
   * Get upcoming reminders for the current user with caching
   * @param userId - User ID
   * @param days - Number of days to look ahead (default: 30)
   * @returns Promise<Reminder[]>
   */
  static async getUpcomingReminders(userId: string, days: number = 30): Promise<Reminder[]> {
    try {
      this.validateUserId(userId);
      
      if (days <= 0 || days > 365) {
        throw new Error('Days must be between 1 and 365');
      }

      const cacheKey = `${userId}_upcoming_${days}`;
      
      // Check cache first
      const cached = this.upcomingRemindersCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
        return cached.data;
      }

      const today = new Date();
      const futureDate = new Date();
      futureDate.setDate(today.getDate() + days);

      const { data, error } = await supabase
        .from('reminders')
        .select('*')
        .eq('user_id', userId)
        .eq('is_completed', false)
        .gte('due_date', today.toISOString().split('T')[0])
        .lte('due_date', futureDate.toISOString().split('T')[0])
        .order('due_date', { ascending: true });

      if (error) {
        throw new Error(`Failed to fetch upcoming reminders: ${error.message}`);
      }

      const reminders = data || [];
      
      // Update cache
      this.upcomingRemindersCache.set(cacheKey, { data: reminders, timestamp: Date.now() });

      return reminders;
    } catch (error) {
      console.error('ReminderService.getUpcomingReminders error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while fetching upcoming reminders');
    }
  }

  /**
   * Get all reminders for a user with caching
   * @param userId - User ID
   * @param includeCompleted - Whether to include completed reminders (default: true)
   * @param useCache - Whether to use cache (default: true)
   * @returns Promise<Reminder[]>
   */
  static async getUserReminders(userId: string, includeCompleted: boolean = true, useCache: boolean = true): Promise<Reminder[]> {
    try {
      this.validateUserId(userId);

      // Check cache first
      if (useCache) {
        const cached = this.remindersCache.get(userId);
        if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
          return includeCompleted ? cached.data : cached.data.filter(r => !r.is_completed);
        }
      }

      let query = supabase
        .from('reminders')
        .select('*')
        .eq('user_id', userId);

      if (!includeCompleted) {
        query = query.eq('is_completed', false);
      }

      const { data, error } = await query.order('due_date', { ascending: true });

      if (error) {
        throw new Error(`Failed to fetch user reminders: ${error.message}`);
      }

      const reminders = data || [];
      
      // Update cache
      if (useCache && includeCompleted) {
        this.remindersCache.set(userId, { data: reminders, timestamp: Date.now() });
      }

      return reminders;
    } catch (error) {
      console.error('ReminderService.getUserReminders error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while fetching user reminders');
    }
  }

  /**
   * Create a new reminder with validation
   * @param reminderData - Reminder data to create
   * @returns Promise<Reminder>
   */
  static async createReminder(reminderData: CreateReminderData): Promise<Reminder> {
    try {
      this.validateCreateReminderData(reminderData);

      const { data, error } = await supabase
        .from('reminders')
        .insert([{
          ...reminderData,
          is_completed: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to create reminder: ${error.message}`);
      }

      // Clear cache for this user
      this.clearUserCache(reminderData.user_id);

      return data;
    } catch (error) {
      console.error('ReminderService.createReminder error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while creating reminder');
    }
  }

  /**
   * Update an existing reminder with validation
   * @param id - Reminder ID
   * @param reminderData - Partial reminder data to update
   * @param userId - User ID for validation
   * @returns Promise<Reminder>
   */
  static async updateReminder(id: string, reminderData: UpdateReminderData, userId: string): Promise<Reminder> {
    try {
      this.validateReminderId(id);
      this.validateUserId(userId);
      this.validateUpdateReminderData(reminderData);

      // Check if reminder exists and belongs to user
      const existingReminder = await this.getReminderById(id, userId);
      if (!existingReminder) {
        throw new Error('Reminder not found or access denied');
      }

      const { data, error } = await supabase
        .from('reminders')
        .update({
          ...reminderData,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to update reminder: ${error.message}`);
      }

      // Clear cache for this user
      this.clearUserCache(userId);

      return data;
    } catch (error) {
      console.error('ReminderService.updateReminder error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while updating reminder');
    }
  }

  /**
   * Delete a reminder with validation
   * @param id - Reminder ID
   * @param userId - User ID for validation
   * @returns Promise<void>
   */
  static async deleteReminder(id: string, userId: string): Promise<void> {
    try {
      this.validateReminderId(id);
      this.validateUserId(userId);

      // Check if reminder exists and belongs to user
      const existingReminder = await this.getReminderById(id, userId);
      if (!existingReminder) {
        throw new Error('Reminder not found or access denied');
      }

      const { error } = await supabase
        .from('reminders')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (error) {
        throw new Error(`Failed to delete reminder: ${error.message}`);
      }

      // Clear cache for this user
      this.clearUserCache(userId);
    } catch (error) {
      console.error('ReminderService.deleteReminder error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while deleting reminder');
    }
  }

  /**
   * Mark a reminder as completed with validation
   * @param id - Reminder ID
   * @param userId - User ID for validation
   * @returns Promise<Reminder>
   */
  static async markAsCompleted(id: string, userId: string): Promise<Reminder> {
    try {
      return await this.updateReminder(id, { is_completed: true }, userId);
    } catch (error) {
      console.error('ReminderService.markAsCompleted error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while marking reminder as completed');
    }
  }

  /**
   * Mark a reminder as incomplete with validation
   * @param id - Reminder ID
   * @param userId - User ID for validation
   * @returns Promise<Reminder>
   */
  static async markAsIncomplete(id: string, userId: string): Promise<Reminder> {
    try {
      return await this.updateReminder(id, { is_completed: false }, userId);
    } catch (error) {
      console.error('ReminderService.markAsIncomplete error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while marking reminder as incomplete');
    }
  }

  /**
   * Get overdue reminders for a user with validation
   * @param userId - User ID
   * @returns Promise<Reminder[]>
   */
  static async getOverdueReminders(userId: string): Promise<Reminder[]> {
    try {
      this.validateUserId(userId);

      const today = new Date().toISOString().split('T')[0];

      const { data, error } = await supabase
        .from('reminders')
        .select('*')
        .eq('user_id', userId)
        .eq('is_completed', false)
        .lt('due_date', today)
        .order('due_date', { ascending: true });

      if (error) {
        throw new Error(`Failed to fetch overdue reminders: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('ReminderService.getOverdueReminders error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while fetching overdue reminders');
    }
  }

  /**
   * Get reminder by ID with validation
   * @param id - Reminder ID
   * @param userId - User ID
   * @returns Promise<Reminder | null>
   */
  static async getReminderById(id: string, userId: string): Promise<Reminder | null> {
    try {
      this.validateReminderId(id);
      this.validateUserId(userId);

      const { data, error } = await supabase
        .from('reminders')
        .select('*')
        .eq('id', id)
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // Reminder not found
        }
        throw new Error(`Failed to fetch reminder: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('ReminderService.getReminderById error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while fetching reminder');
    }
  }

  /**
   * Get reminders by type with validation
   * @param userId - User ID
   * @param type - Reminder type
   * @param includeCompleted - Whether to include completed reminders (default: false)
   * @returns Promise<Reminder[]>
   */
  static async getRemindersByType(
    userId: string, 
    type: 'subscription' | 'salary' | 'bill',
    includeCompleted: boolean = false
  ): Promise<Reminder[]> {
    try {
      this.validateUserId(userId);
      
      if (!['subscription', 'salary', 'bill'].includes(type)) {
        throw new Error('Invalid reminder type');
      }

      let query = supabase
        .from('reminders')
        .select('*')
        .eq('user_id', userId)
        .eq('type', type);

      if (!includeCompleted) {
        query = query.eq('is_completed', false);
      }

      const { data, error } = await query.order('due_date', { ascending: true });

      if (error) {
        throw new Error(`Failed to fetch reminders by type: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('ReminderService.getRemindersByType error:', error);
      throw error instanceof Error ? error : new Error(`Unknown error occurred while fetching ${type} reminders`);
    }
  }

  /**
   * Get reminder statistics with enhanced metrics
   * @param userId - User ID
   * @returns Promise with comprehensive statistics
   */
  static async getReminderStats(userId: string): Promise<{
    total: number;
    completed: number;
    overdue: number;
    upcoming: number;
    byType: Record<string, number>;
    totalAmount: number;
    overdueAmount: number;
    upcomingAmount: number;
  }> {
    try {
      this.validateUserId(userId);

      const [allReminders, overdueReminders, upcomingReminders] = await Promise.all([
        this.getUserReminders(userId),
        this.getOverdueReminders(userId),
        this.getUpcomingReminders(userId, 7)
      ]);

      const completed = allReminders.filter(r => r.is_completed).length;
      
      const byType = allReminders.reduce((acc, reminder) => {
        acc[reminder.type] = (acc[reminder.type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const totalAmount = allReminders.reduce((sum, r) => sum + r.amount, 0);
      const overdueAmount = overdueReminders.reduce((sum, r) => sum + r.amount, 0);
      const upcomingAmount = upcomingReminders.reduce((sum, r) => sum + r.amount, 0);

      return {
        total: allReminders.length,
        completed,
        overdue: overdueReminders.length,
        upcoming: upcomingReminders.length,
        byType,
        totalAmount,
        overdueAmount,
        upcomingAmount
      };
    } catch (error) {
      console.error('ReminderService.getReminderStats error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while calculating reminder statistics');
    }
  }

  /**
   * Get reminders due in a specific date range
   * @param userId - User ID
   * @param startDate - Start date (YYYY-MM-DD)
   * @param endDate - End date (YYYY-MM-DD)
   * @returns Promise<Reminder[]>
   */
  static async getRemindersByDateRange(
    userId: string, 
    startDate: string, 
    endDate: string
  ): Promise<Reminder[]> {
    try {
      this.validateUserId(userId);
      
      if (!startDate || isNaN(Date.parse(startDate))) {
        throw new Error('Valid start date is required');
      }
      if (!endDate || isNaN(Date.parse(endDate))) {
        throw new Error('Valid end date is required');
      }
      if (new Date(startDate) > new Date(endDate)) {
        throw new Error('Start date must be before end date');
      }

      const { data, error } = await supabase
        .from('reminders')
        .select('*')
        .eq('user_id', userId)
        .gte('due_date', startDate)
        .lte('due_date', endDate)
        .order('due_date', { ascending: true });

      if (error) {
        throw new Error(`Failed to fetch reminders by date range: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('ReminderService.getRemindersByDateRange error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while fetching reminders by date range');
    }
  }

  /**
   * Bulk mark reminders as completed
   * @param reminderIds - Array of reminder IDs
   * @param userId - User ID for validation
   * @returns Promise<void>
   */
  static async bulkMarkCompleted(reminderIds: string[], userId: string): Promise<void> {
    try {
      this.validateUserId(userId);
      
      if (!Array.isArray(reminderIds) || reminderIds.length === 0) {
        throw new Error('Valid reminder IDs array is required');
      }

      // Validate all reminder IDs
      reminderIds.forEach(id => this.validateReminderId(id));

      const { error } = await supabase
        .from('reminders')
        .update({ 
          is_completed: true,
          updated_at: new Date().toISOString()
        })
        .in('id', reminderIds)
        .eq('user_id', userId);

      if (error) {
        throw new Error(`Failed to bulk mark reminders as completed: ${error.message}`);
      }

      // Clear cache for this user
      this.clearUserCache(userId);
    } catch (error) {
      console.error('ReminderService.bulkMarkCompleted error:', error);
      throw error instanceof Error ? error : new Error('Unknown error occurred while bulk marking reminders as completed');
    }
  }

  /**
   * Clear all cache (useful for logout or data refresh)
   */
  static clearAllCache(): void {
    this.remindersCache.clear();
    this.upcomingRemindersCache.clear();
  }
}