export type ReminderType = 'subscription' | 'salary' | 'bill';

export interface Reminder {
  id: string;
  title: string;
  type: ReminderType;
  amount: number;
  due_date: string;
  recurring: boolean;
  is_completed: boolean;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateReminderData {
  title: string;
  type: ReminderType;
  amount: number;
  due_date: string;
  recurring: boolean;
  user_id: string;
}

export interface UpdateReminderData {
  title?: string;
  type?: ReminderType;
  amount?: number;
  due_date?: string;
  recurring?: boolean;
  is_completed?: boolean;
}