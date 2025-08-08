import { supabase } from '@/lib/supabase';
import { Reminder, CreateReminderData, UpdateReminderData } from '@/types/reminder';

/**
 * Reminder Service - Handles all reminder-related data operations
 * Follows Single Responsibility Principle - only manages reminder data
 */

export class ReminderService {
  /**
   * Get upcoming reminders for the current user
   * @param userId - User ID
   * @param days - Number of days to look ahead (default: 7)
   * @returns Promise<Reminder[]>
   */
  static async getUpcomingReminders(userId: string, days: number = 7): Promise<Reminder[]> {
    try {
      if (!userId) {
        throw new Error('User ID is required');
      }

      const endDate = new Date();
      endDate.setDate(endDate.getDate() + days);

      const { data, error } = await supabase
        .from('reminders')
        .select('*')
        .eq('user_id', userId)
        .eq('is_completed', false)
        .lte('due_date', endDate.toISOString())
        .order('due_date', { ascending: true });

      if (error) {
        throw new Error(`Failed to fetch upcoming reminders: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching upcoming reminders:', error);
      throw error;
    }
  }

  /**
   * Get all reminders for a user
   * @param userId - User ID
   * @param includeCompleted - Whether to include completed reminders (default: true)
   * @returns Promise<Reminder[]>
   */
  static async getUserReminders(userId: string, includeCompleted: boolean = true): Promise<Reminder[]> {
    try {
      if (!userId) {
        throw new Error('User ID is required');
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

      return data || [];
    } catch (error) {
      console.error('Error fetching user reminders:', error);
      throw error;
    }
  }

  /**
   * Create a new reminder
   * @param reminderData - Reminder data to create
   * @returns Promise<Reminder>
   */
  static async createReminder(reminderData: CreateReminderData): Promise<Reminder> {
    try {
      if (!reminderData.user_id) {
        throw new Error('User ID is required');
      }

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

      return data;
    } catch (error) {
      console.error('Error creating reminder:', error);
      throw error;
    }
  }

  /**
   * Update an existing reminder
   * @param id - Reminder ID
   * @param reminderData - Partial reminder data to update
   * @returns Promise<Reminder>
   */
  static async updateReminder(id: string, reminderData: UpdateReminderData): Promise<Reminder> {
    try {
      if (!id) {
        throw new Error('Reminder ID is required');
      }

      const { data, error } = await supabase
        .from('reminders')
        .update({
          ...reminderData,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to update reminder: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('Error updating reminder:', error);
      throw error;
    }
  }

  /**
   * Delete a reminder
   * @param id - Reminder ID
   * @returns Promise<void>
   */
  static async deleteReminder(id: string): Promise<void> {
    try {
      if (!id) {
        throw new Error('Reminder ID is required');
      }

      const { error } = await supabase
        .from('reminders')
        .delete()
        .eq('id', id);

      if (error) {
        throw new Error(`Failed to delete reminder: ${error.message}`);
      }
    } catch (error) {
      console.error('Error deleting reminder:', error);
      throw error;
    }
  }

  /**
   * Mark a reminder as completed
   * @param id - Reminder ID
   * @returns Promise<Reminder>
   */
  static async markAsCompleted(id: string): Promise<Reminder> {
    try {
      return await this.updateReminder(id, { is_completed: true });
    } catch (error) {
      console.error('Error marking reminder as completed:', error);
      throw error;
    }
  }

  /**
   * Get overdue reminders for a user
   * @param userId - User ID
   * @returns Promise<Reminder[]>
   */
  static async getOverdueReminders(userId: string): Promise<Reminder[]> {
    try {
      if (!userId) {
        throw new Error('User ID is required');
      }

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
      console.error('Error fetching overdue reminders:', error);
      throw error;
    }
  }

  /**
   * Get reminders by type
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
      if (!userId) {
        throw new Error('User ID is required');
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
      console.error('Error fetching reminders by type:', error);
      throw error;
    }
  }

  /**
   * Get reminder statistics for a user
   * @param userId - User ID
   * @returns Promise<{total: number, completed: number, overdue: number, upcoming: number}>
   */
  static async getReminderStats(userId: string): Promise<{
    total: number;
    completed: number;
    overdue: number;
    upcoming: number;
  }> {
    try {
      if (!userId) {
        throw new Error('User ID is required');
      }

      const [allReminders, overdueReminders, upcomingReminders] = await Promise.all([
        this.getUserReminders(userId),
        this.getOverdueReminders(userId),
        this.getUpcomingReminders(userId, 7)
      ]);

      const completed = allReminders.filter(r => r.is_completed).length;

      return {
        total: allReminders.length,
        completed,
        overdue: overdueReminders.length,
        upcoming: upcomingReminders.length
      };
    } catch (error) {
      console.error('Error fetching reminder stats:', error);
      throw error;
    }
  }
}