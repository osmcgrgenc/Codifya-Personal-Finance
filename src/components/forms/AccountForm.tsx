"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { accountSchema } from "@/utils/zod-schemas";
import { z } from "zod";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { AccountService } from "@/services/accountService";
import { Account, AccountFormProps } from "@/types/account";

export type AccountFormValues = z.infer<typeof accountSchema>;

// SVG Icons
const WalletIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

const BuildingIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
  </svg>
);

const CreditCardIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
  </svg>
);

const BanknoteIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

const CheckIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

const AlertIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
  </svg>
);

export function AccountForm({ account, onSuccess, onCancel }: AccountFormProps) {
  const { user } = useAuth();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AccountFormValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: account ? {
      name: account.name,
      type: account.type,
      balance: account.balance,
      currency: account.currency || 'TRY',
      description: account.description || '',
    } : {
      name: '',
      type: 'wallet',
      balance: 0,
      currency: 'TRY',
      description: '',
    },
  });
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const watchedValues = watch();

  const getAccountTypeInfo = (type: string) => {
    switch (type) {
      case 'wallet':
        return { icon: <WalletIcon />, label: 'Cüzdan', description: 'Nakit para ve küçük harcamalar için' };
      case 'bank':
        return { icon: <BuildingIcon />, label: 'Banka Hesabı', description: 'Banka hesabınızdaki para' };
      case 'credit_card':
        return { icon: <CreditCardIcon />, label: 'Kredi Kartı', description: 'Kredi kartı borçları ve limitler' };
      case 'multinet':
        return { icon: <BanknoteIcon />, label: 'Multinet', description: 'Yemek kartı ve benzeri kartlar' };
      default:
        return { icon: <WalletIcon />, label: 'Hesap', description: '' };
    }
  };

  const formatCurrency = (amount: number, currency: string = 'TRY') => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const onSubmit = async (data: AccountFormValues) => {
    setServerError(null);
    setSuccessMessage(null);
    
    if (!user) {
      setServerError("Kullanıcı oturumu bulunamadı.");
      return;
    }

    try {
      let savedAccount: Account;
      
      if (account) {
        // Update existing account
        savedAccount = await AccountService.updateAccount(account.id, {
          name: data.name,
          type: data.type,
          balance: data.balance,
          currency: data.currency,
          description: data.description,
        });
        setSuccessMessage('Hesap başarıyla güncellendi!');
      } else {
        // Create new account
        savedAccount = await AccountService.createAccount({
          name: data.name,
          type: data.type,
          balance: data.balance,
          user_id: user.id,
          currency: data.currency,
          description: data.description,
        });
        setSuccessMessage('Hesap başarıyla oluşturuldu!');
      }
      
      // Show success message briefly before calling onSuccess
      setTimeout(() => {
        onSuccess?.(savedAccount);
      }, 1500);
      
    } catch (error) {
      console.error('Account form error:', error);
      if (error instanceof Error) {
        // Handle specific error types
        if (error.message.includes('duplicate')) {
          setServerError('Bu isimde bir hesap zaten mevcut.');
        } else if (error.message.includes('permission')) {
          setServerError('Bu işlem için yetkiniz bulunmuyor.');
        } else {
          setServerError(error.message);
        }
      } else {
        setServerError('Hesap kaydedilirken beklenmeyen bir hata oluştu.');
      }
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form Section */}
        <div className="space-y-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Account Name */}
            <div className="space-y-2">
              <label htmlFor="name" className="block text-sm font-semibold text-gray-900 dark:text-white">
                Hesap Adı *
              </label>
              <input
                id="name"
                type="text"
                placeholder="Örn: Ana Hesap, Kredi Kartım"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-red-500 text-sm flex items-center gap-1">
                  <AlertIcon />
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Account Type Selection */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-gray-900 dark:text-white">
                Hesap Türü *
              </label>
              <div className="grid grid-cols-2 gap-3">
                {['wallet', 'bank', 'credit_card', 'multinet'].map((type) => {
                  const typeInfo = getAccountTypeInfo(type);
                  return (
                    <label
                      key={type}
                      className={`relative flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                        watchedValues.type === type
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                      }`}
                    >
                      <input
                        type="radio"
                        value={type}
                        className="sr-only"
                        {...register("type")}
                      />
                      <div className="flex items-center space-x-3 w-full">
                        <div className={`p-2 rounded-lg ${
                          watchedValues.type === type
                            ? 'bg-blue-100 text-blue-600 dark:bg-blue-800 dark:text-blue-300'
                            : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                        }`}>
                          {typeInfo.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {typeInfo.label}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {typeInfo.description}
                          </p>
                        </div>
                      </div>
                      {watchedValues.type === type && (
                        <div className="absolute top-2 right-2 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                          <CheckIcon />
                        </div>
                      )}
                    </label>
                  );
                })}
              </div>
              {errors.type && (
                <p className="text-red-500 text-sm flex items-center gap-1">
                  <AlertIcon />
                  {errors.type.message}
                </p>
              )}
            </div>

            {/* Balance and Currency */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="balance" className="block text-sm font-semibold text-gray-900 dark:text-white">
                  Bakiye *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400">
                    {watchedValues.currency === 'TRY' ? '₺' : watchedValues.currency === 'USD' ? '$' : '€'}
                  </span>
                  <input
                    id="balance"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200"
                    {...register("balance", { valueAsNumber: true })}
                  />
                </div>
                {errors.balance && (
                  <p className="text-red-500 text-sm flex items-center gap-1">
                    <AlertIcon />
                    {errors.balance.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="currency" className="block text-sm font-semibold text-gray-900 dark:text-white">
                  Para Birimi
                </label>
                <select
                  id="currency"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-all duration-200"
                  {...register("currency")}
                >
                  <option value="TRY">Türk Lirası (₺)</option>
                  <option value="USD">Amerikan Doları ($)</option>
                  <option value="EUR">Euro (€)</option>
                </select>
                {errors.currency && (
                  <p className="text-red-500 text-sm flex items-center gap-1">
                    <AlertIcon />
                    {errors.currency.message}
                  </p>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label htmlFor="description" className="block text-sm font-semibold text-gray-900 dark:text-white">
                Açıklama
              </label>
              <textarea
                id="description"
                placeholder="Bu hesap hakkında kısa bir açıklama yazabilirsiniz..."
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 resize-none"
                rows={3}
                {...register("description")}
              />
              {errors.description && (
                <p className="text-red-500 text-sm flex items-center gap-1">
                  <AlertIcon />
                  {errors.description.message}
                </p>
              )}
            </div>
            {/* Messages */}
            {successMessage && (
              <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
                  <CheckIcon />
                  <span className="font-medium">{successMessage}</span>
                </div>
              </div>
            )}

            {serverError && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                <div className="flex items-center gap-2 text-red-800 dark:text-red-200">
                  <AlertIcon />
                  <span className="font-medium">{serverError}</span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              {onCancel && (
                <button
                  type="button"
                  className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200 font-medium"
                  onClick={onCancel}
                  disabled={isSubmitting}
                >
                  İptal
                </button>
              )}
              <button
                type="submit"
                className={`${onCancel ? 'flex-1' : 'w-full'} px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed`}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Kaydediliyor...
                  </div>
                ) : (
                  account ? "Hesabı Güncelle" : "Hesap Oluştur"
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Preview Section */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Hesap Önizleme
            </h3>
            
            {watchedValues.name || watchedValues.type ? (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-600 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300">
                      {getAccountTypeInfo(watchedValues.type || 'wallet').icon}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {watchedValues.name || 'Hesap Adı'}
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {getAccountTypeInfo(watchedValues.type || 'wallet').label}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      {formatCurrency(watchedValues.balance || 0, watchedValues.currency || 'TRY')}
                    </p>
                  </div>
                </div>
                {watchedValues.description && (
                  <p className="mt-3 text-sm text-gray-600 dark:text-gray-300 pt-3 border-t border-gray-200 dark:border-gray-600">
                    {watchedValues.description}
                  </p>
                )}
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-8 border border-gray-200 dark:border-gray-600 text-center">
                <div className="text-gray-400 dark:text-gray-500 mb-2">
                  <WalletIcon />
                </div>
                <p className="text-gray-500 dark:text-gray-400">
                  Hesap bilgilerini doldurun
                </p>
              </div>
            )}
          </div>

          {/* Tips */}
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
              💡 İpuçları
            </h4>
            <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
              <li>• Hesap adını tanımlayıcı seçin</li>
              <li>• Doğru hesap türünü seçmeyi unutmayın</li>
              <li>• Mevcut bakiyenizi doğru girin</li>
              <li>• Açıklama alanını kullanarak notlar ekleyebilirsiniz</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}