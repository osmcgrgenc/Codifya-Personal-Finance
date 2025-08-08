"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { accountSchema } from "@/utils/zod-schemas";
import { z } from "zod";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Account, CreateAccountData } from "@/types/account";
import { useAuth } from "@/hooks/useAuth";

export type AccountFormValues = z.infer<typeof accountSchema>;

interface AccountFormProps {
  account?: Account;
  onSuccess?: () => void;
}

export function AccountForm({ account, onSuccess }: AccountFormProps) {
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
    } : undefined,
  });
  const [serverError, setServerError] = useState<string | null>(null);

  const onSubmit = async (data: AccountFormValues) => {
    setServerError(null);
    if (!user) {
      setServerError("Kullanıcı oturumu bulunamadı.");
      return;
    }

    if (account) {
      // Update existing account
      const { error } = await supabase
        .from("accounts")
        .update({
          name: data.name,
          type: data.type,
          balance: data.balance,
        })
        .eq("id", account.id)
        .eq("user_id", user.id);
      
      if (error) {
        setServerError(error.message);
      } else {
        onSuccess?.();
      }
    } else {
      // Create new account
      const { error } = await supabase
        .from("accounts")
        .insert({
          name: data.name,
          type: data.type,
          balance: data.balance,
          user_id: user.id,
        });
      
      if (error) {
        setServerError(error.message);
      } else {
        onSuccess?.();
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
          className="input input-bordered w-full"
          {...register("balance", { valueAsNumber: true })}
        />
        {errors.balance && (
          <p className="text-red-500 text-xs mt-1">{errors.balance.message}</p>
        )}
      </div>
      {serverError && <div className="text-red-600 text-sm">{serverError}</div>}
      <button
        type="submit"
        className="btn btn-primary w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Kaydediliyor..." : account ? "Güncelle" : "Hesap Ekle"}
      </button>
    </form>
  );
}