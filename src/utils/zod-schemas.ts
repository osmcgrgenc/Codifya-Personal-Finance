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
  name: z.string()
    .min(1, { message: 'Hesap adı gereklidir.' })
    .max(50, { message: 'Hesap adı en fazla 50 karakter olabilir.' })
    .regex(/^[a-zA-ZğüşıöçĞÜŞİÖÇ0-9\s\-_]+$/, { 
      message: 'Hesap adı sadece harf, rakam, boşluk, tire ve alt çizgi içerebilir.' 
    }),
  type: z.enum(['wallet', 'bank', 'credit_card', 'multinet'], {
    message: 'Geçerli bir hesap türü seçiniz.',
  }),
  balance: z.number()
    .min(-999999999, { message: 'Bakiye çok düşük.' })
    .max(999999999, { message: 'Bakiye çok yüksek.' })
    .refine((val) => Number.isFinite(val), { message: 'Geçerli bir bakiye giriniz.' }),
  currency: z.string()
    .min(3, { message: 'Para birimi kodu 3 karakter olmalıdır.' })
    .max(3, { message: 'Para birimi kodu 3 karakter olmalıdır.' })
    .optional(),
  description: z.string()
    .max(200, { message: 'Açıklama en fazla 200 karakter olabilir.' })
    .optional(),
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
  title: z.string()
    .min(1, { message: 'Başlık gereklidir.' })
    .max(100, { message: 'Başlık en fazla 100 karakter olabilir.' })
    .regex(/^[a-zA-ZğüşıöçĞÜŞİÖÇ0-9\s\-_.,!?]+$/, { 
      message: 'Başlık sadece harf, rakam, boşluk ve temel noktalama işaretleri içerebilir.' 
    }),
  type: z.enum(['subscription', 'salary', 'bill'], {
    message: 'Geçerli bir hatırlatma türü seçiniz.',
  }),
  amount: z.number()
    .min(0, { message: 'Tutar 0 veya daha büyük olmalıdır.' })
    .max(999999999, { message: 'Tutar çok yüksek.' })
    .refine((val) => Number.isFinite(val), { message: 'Geçerli bir tutar giriniz.' }),
  due_date: z.string()
    .min(1, { message: 'Vade tarihi gereklidir.' })
    .refine((date) => {
      const parsedDate = new Date(date);
      return !isNaN(parsedDate.getTime());
    }, { message: 'Geçerli bir tarih formatı giriniz.' }),
  recurring: z.boolean(),
  user_id: z.string().min(1, { message: 'Kullanıcı ID gereklidir.' }),
});

export const createReminderSchema = reminderSchema;

export const updateReminderSchema = reminderSchema.partial().omit({ user_id: true });

// Recurring Transaction Schemas
export const recurringTransactionSchema = z.object({
  title: z.string()
    .min(1, { message: 'Başlık gereklidir.' })
    .max(100, { message: 'Başlık en fazla 100 karakter olabilir.' })
    .regex(/^[a-zA-ZğüşıöçĞÜŞİÖÇ0-9\s\-_.,!?]+$/, { 
      message: 'Başlık sadece harf, rakam, boşluk ve temel noktalama işaretleri içerebilir.' 
    }),
  amount: z.number()
    .min(0.01, { message: 'Tutar 0.01 den büyük olmalıdır.' })
    .max(999999999, { message: 'Tutar çok yüksek.' })
    .refine((val) => Number.isFinite(val), { message: 'Geçerli bir tutar giriniz.' }),
  start_date: z.string()
    .min(1, { message: 'Başlangıç tarihi gereklidir.' })
    .refine((date) => {
      const parsedDate = new Date(date);
      return !isNaN(parsedDate.getTime());
    }, { message: 'Geçerli bir başlangıç tarihi giriniz.' }),
  end_date: z.string()
    .optional()
    .refine((date) => {
      if (!date) return true;
      const parsedDate = new Date(date);
      return !isNaN(parsedDate.getTime());
    }, { message: 'Geçerli bir bitiş tarihi giriniz.' }),
  frequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'], {
    message: 'Geçerli bir tekrar sıklığı seçiniz.',
  }),
  type: z.enum(['INCOME', 'EXPENSE', 'SUBSCRIPTION', 'LOAN_PAYMENT', 'SALARY'], {
    message: 'Geçerli bir işlem türü seçiniz.',
  }),
  category: z.string()
    .max(50, { message: 'Kategori en fazla 50 karakter olabilir.' })
    .optional(),
  description: z.string()
    .max(200, { message: 'Açıklama en fazla 200 karakter olabilir.' })
    .optional(),
  account_id: z.string()
    .min(1, { message: 'Hesap seçimi zorunludur.' }),
  user_id: z.string()
    .min(1, { message: 'Kullanıcı ID gereklidir.' }),
}).refine((data) => {
  if (data.end_date && data.start_date) {
    const startDate = new Date(data.start_date);
    const endDate = new Date(data.end_date);
    return endDate > startDate;
  }
  return true;
}, {
  message: 'Bitiş tarihi başlangıç tarihinden sonra olmalıdır.',
  path: ['end_date'],
});

export const createRecurringTransactionSchema = recurringTransactionSchema;

export const updateRecurringTransactionSchema = recurringTransactionSchema
  .partial()
  .omit({ user_id: true })
  .refine((data) => {
    if (data.end_date && data.start_date) {
      const startDate = new Date(data.start_date);
      const endDate = new Date(data.end_date);
      return endDate > startDate;
    }
    return true;
  }, {
    message: 'Bitiş tarihi başlangıç tarihinden sonra olmalıdır.',
    path: ['end_date'],
  });