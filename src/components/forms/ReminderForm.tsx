"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { reminderSchema } from "@/utils/zod-schemas";
import { z } from "zod";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Reminder } from "@/types/reminder";

export type ReminderFormValues = z.infer<typeof reminderSchema>;

interface ReminderFormProps {
  reminder?: Reminder;
  onSuccess?: () => void;
}

export function ReminderForm({ reminder, onSuccess }: ReminderFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
  } = useForm<ReminderFormValues>({
    resolver: zodResolver(reminderSchema),
    defaultValues: reminder ? {
      title: reminder.title,
      type: reminder.type,
      amount: reminder.amount,
      due_date: reminder.due_date.split("T")[0],
      recurring: reminder.recurring,
    } : undefined,
  });
  const [serverError, setServerError] = useState<string | null>(null);

  const onSubmit = async (data: ReminderFormValues) => {
    setServerError(null);
    const user = await supabase.auth.getUser();
    if (!user.data.user) {
      setServerError("Kullanıcı oturumu bulunamadı.");
      return;
    }

    if (reminder) {
      // Update existing reminder
      const { error } = await supabase
        .from("reminders")
        .update({
          title: data.title,
          type: data.type,
          amount: data.amount,
          due_date: data.due_date,
          recurring: data.recurring,
        })
        .eq("id", reminder.id)
        .eq("user_id", user.data.user.id);
      
      if (error) {
        setServerError(error.message);
      } else {
        onSuccess?.();
      }
    } else {
      // Create new reminder
      const { error } = await supabase
        .from("reminders")
        .insert({
          title: data.title,
          type: data.type,
          amount: data.amount,
          due_date: data.due_date,
          recurring: data.recurring,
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
        <label htmlFor="title" className="block text-sm font-medium mb-1">
          Başlık
        </label>
        <input
          id="title"
          type="text"
          className="input input-bordered w-full"
          {...register("title")}
        />
        {errors.title && (
          <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>
        )}
      </div>
      <div>
        <label htmlFor="type" className="block text-sm font-medium mb-1">
          Hatırlatma Türü
        </label>
        <select
          id="type"
          className="select select-bordered w-full"
          {...register("type")}
        >
          <option value="">Tür seçin</option>
          <option value="subscription">Abonelik</option>
          <option value="salary">Maaş</option>
          <option value="bill">Fatura</option>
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
        <label htmlFor="due_date" className="block text-sm font-medium mb-1">
          Vade Tarihi
        </label>
        <input
          id="due_date"
          type="date"
          className="input input-bordered w-full"
          {...register("due_date")}
        />
        {errors.due_date && (
          <p className="text-red-500 text-xs mt-1">{errors.due_date.message}</p>
        )}
      </div>
      <div className="flex items-center gap-2">
        <input
          id="recurring"
          type="checkbox"
          className="checkbox"
          {...register("recurring")}
        />
        <label htmlFor="recurring" className="text-sm font-medium">
          Tekrarlayan
        </label>
      </div>
      {serverError && <div className="text-red-600 text-sm">{serverError}</div>}
      <button
        type="submit"
        className="btn btn-primary w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Kaydediliyor..." : reminder ? "Güncelle" : "Hatırlatma Ekle"}
      </button>
    </form>
  );
} 