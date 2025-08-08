import { supabase } from '@/lib/supabase';

/**
 * Reminder Service - Handles all reminder-related data operations
 * Follows Single Responsibility Principle - only manages reminder data
 */

export interface Reminder {
  id: string;
  user_id: string;
  title: string;
  type: 'subscription' | 'salary' | 'bill';
  amount: number;
  due_date: string;
  recurring: boolean;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export class ReminderService {
  /**
   * Get upcoming reminders for a user (client-side)
   */
  static async getUpcomingReminders(userId: string, limit: number = 5): Promise<Reminder[]> {
    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('reminders')
      .select('*')
      .eq('user_id', userId)
      .eq('is_completed', false)
      .gte('due_date', today)
      .order('due_date', { ascending: true })
      .limit(limit);

    if (error) {
      throw new Error(`Failed to fetch upcoming reminders: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Get all reminders for a user (client-side)
   */
  static async getUserReminders(userId: string): Promise<Reminder[]> {
    const { data, error } = await supabase
      .from('reminders')
      .select('*')
      .eq('user_id', userId)
      .order('due_date', { ascending: true });

    if (error) {
      throw new Error(`Failed to fetch reminders: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Create a new reminder (client-side)
   */
  static async createReminder(reminderData: Omit<Reminder, 'id' | 'created_at' | 'updated_at'>): Promise<Reminder> {
    const { data, error } = await supabase
      .from('reminders')
      .insert(reminderData)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create reminder: ${error.message}`);
    }

    return data;
  }

  /**
   * Update an existing reminder (client-side)
   */
  static async updateReminder(
    reminderId: string, 
    reminderData: Partial<Omit<Reminder, 'id' | 'created_at' | 'updated_at'>>,
    userId: string
  ): Promise<Reminder> {
    const { data, error } = await supabase
      .from('reminders')
      .update(reminderData)
      .eq('id', reminderId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update reminder: ${error.message}`);
    }

    return data;
  }

  /**
   * Mark reminder as completed (client-side)
   */
  static async completeReminder(reminderId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('reminders')
      .update({ is_completed: true })
      .eq('id', reminderId)
      .eq('user_id', userId);

    if (error) {
      throw new Error(`Failed to complete reminder: ${error.message}`);
    }
  }

  /**
   * Delete a reminder (client-side)
   */
  static async deleteReminder(reminderId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('reminders')
      .delete()
      .eq('id', reminderId)
      .eq('user_id', userId);

    if (error) {
      throw new Error(`Failed to delete reminder: ${error.message}`);
    }
  }
}