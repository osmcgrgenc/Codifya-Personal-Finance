"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { accountSchema } from "@/utils/zod-schemas";
import { z } from "zod";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { AccountService } from "@/services/accountService";
import { Account, AccountFormProps, CreateAccountData } from "@/types/account";

export type AccountFormValues = z.infer<typeof accountSchema>;

export function AccountForm({ account, onSuccess, onCancel }: AccountFormProps) {
  const { user } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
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

  const onSubmit = async (data: AccountFormValues) => {
    setServerError(null);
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
        }, user.id);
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
      }
      
      onSuccess?.(savedAccount);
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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 w-full max-w-md mx-auto">
      <div>
        <label htmlFor="name" className="block text-sm font-medium mb-1">
          Hesap Adı
        </label>
        <input
          id="name"
          type="text"
          placeholder="Örn: Ana Hesap, Kredi Kartım"
          className="input input-bordered w-full"
          {...register("name")}
        />
        {errors.name && (
          <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
        )}
      </div>
      <div>
        <label htmlFor="type" className="block text-sm font-medium mb-1">
          Hesap Türü
        </label>
        <select
          id="type"
          className="select select-bordered w-full"
          {...register("type")}
        >
          <option value="">Hesap türü seçin</option>
          <option value="wallet">Cüzdan</option>
          <option value="bank">Banka</option>
          <option value="credit_card">Kredi Kartı</option>
          <option value="multinet">Multinet</option>
        </select>
        {errors.type && (
          <p className="text-red-500 text-xs mt-1">{errors.type.message}</p>
        )}
      </div>
      <div>
        <label htmlFor="balance" className="block text-sm font-medium mb-1">
          Bakiye
        </label>
        <input
          id="balance"
          type="number"
          step="0.01"
          placeholder="0.00"
          className="input input-bordered w-full"
          {...register("balance", { valueAsNumber: true })}
        />
        {errors.balance && (
          <p className="text-red-500 text-xs mt-1">{errors.balance.message}</p>
        )}
      </div>
      <div>
        <label htmlFor="currency" className="block text-sm font-medium mb-1">
          Para Birimi
        </label>
        <select
          id="currency"
          className="select select-bordered w-full"
          {...register("currency")}
        >
          <option value="TRY">Türk Lirası (TRY)</option>
          <option value="USD">Amerikan Doları (USD)</option>
          <option value="EUR">Euro (EUR)</option>
        </select>
        {errors.currency && (
          <p className="text-red-500 text-xs mt-1">{errors.currency.message}</p>
        )}
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-medium mb-1">
          Açıklama
        </label>
        <textarea
          id="description"
          placeholder="Bu hesap hakkında kısa bir açıklama yazabilirsiniz..."
          className="textarea textarea-bordered w-full"
          rows={3}
          {...register("description")}
        />
        {errors.description && (
          <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>
        )}
      </div>
      {serverError && (
        <div className="alert alert-error">
          <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{serverError}</span>
        </div>
      )}
      <div className="flex gap-3">
        {onCancel && (
          <button
            type="button"
            className="btn btn-outline flex-1"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            İptal
          </button>
        )}
        <button
          type="submit"
          className={`btn btn-primary ${onCancel ? 'flex-1' : 'w-full'}`}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <span className="loading loading-spinner loading-sm"></span>
              Kaydediliyor...
            </>
          ) : (
            account ? "Güncelle" : "Hesap Ekle"
          )}
        </button>
      </div>
    </form>
  );
}