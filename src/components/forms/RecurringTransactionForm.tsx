'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createRecurringTransactionSchema } from '@/utils/zod-schemas';
import { RecurringTransactionService } from '@/services/recurringTransactionService';
import { AccountService } from '@/services/accountService';
import { useAuth } from '@/hooks/useAuth';
import { 
  RecurringTransaction,
  RecurringTransactionFormValues, 
  FREQUENCY_OPTIONS, 
  RECURRING_TYPE_OPTIONS,
  RecurringTransactionFormProps 
} from '@/types/recurringTransaction';
import { Account } from '@/types/account';

export function RecurringTransactionForm({ 
  recurringTransaction, 
  onSuccess, 
  onCancel 
}: RecurringTransactionFormProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset
  } = useForm<RecurringTransactionFormValues>({
    resolver: zodResolver(createRecurringTransactionSchema.omit({ user_id: true })),
    defaultValues: {
      title: recurringTransaction?.title || '',
      amount: recurringTransaction?.amount || 0,
      start_date: recurringTransaction?.start_date || new Date().toISOString().split('T')[0],
      end_date: recurringTransaction?.end_date || '',
      frequency: recurringTransaction?.frequency || 'MONTHLY',
      type: recurringTransaction?.type || 'EXPENSE',
      category: recurringTransaction?.category || '',
      description: recurringTransaction?.description || '',
      account_id: recurringTransaction?.account_id || ''
    }
  });

  const watchedValues = watch();

  // Load accounts
  useEffect(() => {
    const loadAccounts = async () => {
      if (!user?.id) return;
      
      try {
        setLoadingAccounts(true);
        const userAccounts = await AccountService.getUserAccounts(user.id);
        setAccounts(userAccounts);
        
        // Set default account if not editing
        if (!recurringTransaction && userAccounts.length > 0) {
          setValue('account_id', userAccounts[0].id);
        }
      } catch (error) {
        console.error('Error loading accounts:', error);
      } finally {
        setLoadingAccounts(false);
      }
    };

    loadAccounts();
  }, [user?.id, recurringTransaction, setValue]);

  const onSubmit = async (data: RecurringTransactionFormValues) => {
    if (!user?.id) return;

    try {
      setLoading(true);
      
      const recurringTransactionData = {
        ...data,
        user_id: user.id,
        end_date: data.end_date || null
      };

      let result: RecurringTransaction | undefined;
      if (recurringTransaction) {
        // Update existing
        result = await RecurringTransactionService.updateRecurringTransaction(
          recurringTransaction.id,
          recurringTransactionData,
          user.id
        );
      } else {
        // Create new
        result = await RecurringTransactionService.createRecurringTransaction(recurringTransactionData);
      }

      onSuccess?.(result || recurringTransaction);
      if (!recurringTransaction) {
        reset();
      }
    } catch (error) {
      console.error('Error saving recurring transaction:', error);
      alert(error instanceof Error ? error.message : 'Bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const getTypeInfo = (type: string) => {
    return RECURRING_TYPE_OPTIONS.find(option => option.value === type);
  };

  const getFrequencyInfo = (frequency: string) => {
    return FREQUENCY_OPTIONS.find(option => option.value === frequency);
  };

  // SVG Icons
  const CalendarIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );

  const CurrencyIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
    </svg>
  );

  const RepeatIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  );

  const TagIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
    </svg>
  );

  const DocumentIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );

  const AlertIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
    </svg>
  );

  if (loadingAccounts) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Hesaplar yükleniyor...</span>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {recurringTransaction ? 'Tekrarlayan İşlemi Düzenle' : 'Yeni Tekrarlayan İşlem'}
        </h2>
        <p className="text-gray-600">
          Düzenli gelir ve giderlerinizi otomatik olarak takip edin
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Başlık *
          </label>
          <input
            {...register('title')}
            type="text"
            placeholder="örn: Netflix Aboneliği, Maaş, Kredi Kartı Taksiti"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          />
          {errors.title && (
            <p className="text-red-500 text-sm flex items-center gap-1 mt-1">
              <AlertIcon />
              {errors.title.message}
            </p>
          )}
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tutar *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <CurrencyIcon />
            </div>
            <input
              {...register('amount', { valueAsNumber: true })}
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <span className="text-gray-500 text-sm">₺</span>
            </div>
          </div>
          {errors.amount && (
            <p className="text-red-500 text-sm flex items-center gap-1 mt-1">
              <AlertIcon />
              {errors.amount.message}
            </p>
          )}
        </div>

        {/* Type Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            İşlem Türü *
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {RECURRING_TYPE_OPTIONS.map((option) => (
              <label
                key={option.value}
                className={`relative flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                  watchedValues.type === option.value
                    ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <input
                  {...register('type')}
                  type="radio"
                  value={option.value}
                  className="sr-only"
                />
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{option.icon}</span>
                  <div>
                    <div className="font-medium text-gray-900">{option.label}</div>
                    <div className="text-sm text-gray-500">{option.description}</div>
                  </div>
                </div>
                {watchedValues.type === option.value && (
                  <div className="absolute top-2 right-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  </div>
                )}
              </label>
            ))}
          </div>
          {errors.type && (
            <p className="text-red-500 text-sm flex items-center gap-1 mt-1">
              <AlertIcon />
              {errors.type.message}
            </p>
          )}
        </div>

        {/* Frequency */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tekrar Sıklığı *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <RepeatIcon />
            </div>
            <select
              {...register('frequency')}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 appearance-none bg-white"
            >
              {FREQUENCY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label} - {option.description}
                </option>
              ))}
            </select>
          </div>
          {errors.frequency && (
            <p className="text-red-500 text-sm flex items-center gap-1 mt-1">
              <AlertIcon />
              {errors.frequency.message}
            </p>
          )}
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Başlangıç Tarihi *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <CalendarIcon />
              </div>
              <input
                {...register('start_date')}
                type="date"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
            </div>
            {errors.start_date && (
              <p className="text-red-500 text-sm flex items-center gap-1 mt-1">
                <AlertIcon />
                {errors.start_date.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bitiş Tarihi (Opsiyonel)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <CalendarIcon />
              </div>
              <input
                {...register('end_date')}
                type="date"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
            </div>
            {errors.end_date && (
              <p className="text-red-500 text-sm flex items-center gap-1 mt-1">
                <AlertIcon />
                {errors.end_date.message}
              </p>
            )}
          </div>
        </div>

        {/* Account Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Hesap *
          </label>
          <select
            {...register('account_id')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 appearance-none bg-white"
          >
            <option value="">Hesap seçiniz</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name} ({account.balance.toLocaleString('tr-TR')} ₺)
              </option>
            ))}
          </select>
          {errors.account_id && (
            <p className="text-red-500 text-sm flex items-center gap-1 mt-1">
              <AlertIcon />
              {errors.account_id.message}
            </p>
          )}
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Kategori
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <TagIcon />
            </div>
            <input
              {...register('category')}
              type="text"
              placeholder="örn: Eğlence, Ulaşım, Teknoloji"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>
          {errors.category && (
            <p className="text-red-500 text-sm flex items-center gap-1 mt-1">
              <AlertIcon />
              {errors.category.message}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Açıklama
          </label>
          <div className="relative">
            <div className="absolute top-3 left-3 pointer-events-none">
              <DocumentIcon />
            </div>
            <textarea
              {...register('description')}
              rows={3}
              placeholder="İşlem hakkında ek bilgiler..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
            />
          </div>
          {errors.description && (
            <p className="text-red-500 text-sm flex items-center gap-1 mt-1">
              <AlertIcon />
              {errors.description.message}
            </p>
          )}
        </div>

        {/* Preview */}
        {watchedValues.title && watchedValues.amount && watchedValues.frequency && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">Önizleme</h4>
            <div className="text-sm text-blue-800">
              <p>
                <strong>{watchedValues.title}</strong> - {watchedValues.amount.toLocaleString('tr-TR')} ₺
              </p>
              <p>
                {getFrequencyInfo(watchedValues.frequency)?.description} tekrarlanacak
              </p>
              <p>
                Tür: {getTypeInfo(watchedValues.type)?.label}
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-6">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 px-6 rounded-lg font-medium hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Kaydediliyor...
              </div>
            ) : (
              recurringTransaction ? 'Güncelle' : 'Oluştur'
            )}
          </button>
          
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200"
            >
              İptal
            </button>
          )}
        </div>
      </form>
    </div>
  );
}