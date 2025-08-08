"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { transactionSchema } from "@/utils/zod-schemas";
import { z } from "zod";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Transaction } from "@/types/transaction";
import { Account } from "@/types/account";

export type TransactionFormValues = z.infer<typeof transactionSchema>;

interface TransactionFormProps {
  transaction?: Transaction;
  onSuccess?: () => void;
}

export function TransactionForm({ transaction, onSuccess }: TransactionFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: transaction ? {
      type: transaction.type,
      amount: transaction.amount,
      date: transaction.date.split("T")[0],
      account_id: transaction.account_id,
      description: transaction.description,
    } : undefined,
  });
  const [serverError, setServerError] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);

  useEffect(() => {
    async function fetchAccounts() {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;
      const { data } = await supabase
        .from("accounts")
        .select("*")
        .eq("user_id", userData.user.id);
      if (data) setAccounts(data);
    }
    fetchAccounts();
  }, []);

  const onSubmit = async (data: TransactionFormValues) => {
    setServerError(null);
    const user = await supabase.auth.getUser();
    if (!user.data.user) {
      setServerError("Kullanıcı oturumu bulunamadı.");
      return;
    }

    if (transaction) {
      // Update existing transaction
      const { error } = await supabase
        .from("transactions")
        .update({
          type: data.type,
          amount: data.amount,
          date: data.date,
          account_id: data.account_id,
          description: data.description,
        })
        .eq("id", transaction.id)
        .eq("user_id", user.data.user.id);
      if (error) {
        setServerError(error.message);
      } else {
        onSuccess?.();
      }
    } else {
      // Create new transaction
      const { error } = await supabase
        .from("transactions")
        .insert({
          type: data.type,
          amount: data.amount,
          date: data.date,
          account_id: data.account_id,
          description: data.description,
          user_id: user.data.user.id,
        });
      if (error) {
        setServerError(error.message);
      } else {
        reset();
        onSuccess?.();
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 w-full max-w-md mx-auto">
      <div>
        <label htmlFor="type" className="block text-sm font-medium mb-1">
          İşlem Türü
        </label>
        <select
          id="type"
          className="select select-bordered w-full"
          {...register("type")}
        >
          <option value="">İşlem türü seçin</option>
          <option value="income">Gelir</option>
          <option value="expense">Gider</option>
          <option value="transfer">Transfer</option>
          <option value="salary">Maaş</option>
        </select>
        {errors.type && (
          <p className="text-red-500 text-xs mt-1">{errors.type.message}</p>
        )}
      </div>
      <div>
        <label htmlFor="amount" className="block text-sm font-medium mb-1">
          Tutar
        </label>
        <input
          id="amount"
          type="number"
          step="0.01"
          className="input input-bordered w-full"
          {...register("amount", { valueAsNumber: true })}
        />
        {errors.amount && (
          <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>
        )}
      </div>
      <div>
        <label htmlFor="date" className="block text-sm font-medium mb-1">
          Tarih
        </label>
        <input
          id="date"
          type="date"
          className="input input-bordered w-full"
          {...register("date")}
        />
        {errors.date && (
          <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>
        )}
      </div>
      <div>
        <label htmlFor="account_id" className="block text-sm font-medium mb-1">
          Hesap
        </label>
        <select
          id="account_id"
          className="select select-bordered w-full"
          {...register("account_id")}
        >
          <option value="">Hesap seçin</option>
          {accounts.map((acc) => (
            <option key={acc.id} value={acc.id}>
              {acc.name}
            </option>
          ))}
        </select>
        {errors.account_id && (
          <p className="text-red-500 text-xs mt-1">{errors.account_id.message}</p>
        )}
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-medium mb-1">
          Açıklama (opsiyonel)
        </label>
        <input
          id="description"
          type="text"
          className="input input-bordered w-full"
          {...register("description")}
        />
        {errors.description && (
          <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>
        )}
      </div>
      {serverError && <div className="text-red-600 text-sm">{serverError}</div>}
      <button
        type="submit"
        className="btn btn-primary w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Kaydediliyor..." : transaction ? "Güncelle" : "İşlem Ekle"}
      </button>
    </form>
  );
}