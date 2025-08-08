import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email({ message: 'Geçerli bir e-posta giriniz.' }),
  password: z.string().min(6, { message: 'Şifre en az 6 karakter olmalı.' }),
});

export const registerSchema = loginSchema.extend({
  confirmPassword: z.string().min(6, { message: 'Şifre tekrarı en az 6 karakter olmalı.' }),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Şifreler eşleşmiyor.',
  path: ['confirmPassword'],
});

export const accountSchema = z.object({
  name: z.string().min(1, { message: 'Hesap adı gereklidir.' }),
  type: z.enum(['wallet', 'bank', 'credit_card', 'multinet'], {
    message: 'Geçerli bir hesap türü seçiniz.',
  }),
  balance: z.number().min(0, { message: 'Bakiye 0 veya daha büyük olmalıdır.' }),
});

export const updateAccountSchema = accountSchema.partial();

export const transactionSchema = z.object({
  type: z.enum(['income', 'expense', 'transfer', 'salary'], {
    message: 'Geçerli bir işlem türü seçiniz.',
  }),
  amount: z.number().min(0.01, { message: 'Tutar 0’dan büyük olmalı.' }),
  date: z.string().min(1, { message: 'Tarih gereklidir.' }),
  account_id: z.string().min(1, { message: 'Hesap seçimi zorunlu.' }),
  description: z.string().optional(),
});

export const updateTransactionSchema = transactionSchema.partial();

export const reminderSchema = z.object({
  title: z.string().min(1, { message: 'Başlık gereklidir.' }),
  type: z.enum(['subscription', 'salary', 'bill'], {
    message: 'Geçerli bir hatırlatma türü seçiniz.',
  }),
  amount: z.number().min(0, { message: 'Tutar 0 veya daha büyük olmalıdır.' }),
  due_date: z.string().min(1, { message: 'Vade tarihi gereklidir.' }),
  recurring: z.boolean(),
});

export const updateReminderSchema = reminderSchema.partial();