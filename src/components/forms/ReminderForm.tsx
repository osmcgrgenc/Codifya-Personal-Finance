"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { reminderSchema } from "@/utils/zod-schemas";
import { z } from "zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Reminder } from "@/types/reminder";

export type ReminderFormValues = z.infer<typeof reminderSchema>;

interface ReminderFormProps {
  reminder?: Reminder;
  onSuccess?: () => void;
}

export function ReminderForm({ reminder, onSuccess }: ReminderFormProps) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm<ReminderFormValues>({
    resolver: zodResolver(reminderSchema),
    defaultValues: reminder ? {
      title: reminder.title,
      type: reminder.type,
      amount: reminder.amount,
      due_date: reminder.due_date.split("T")[0],
      recurring: reminder.recurring,
    } : {
      title: "",
      type: undefined,
      amount: 0,
      due_date: "",
      recurring: false,
    },
  });
  
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const watchedType = watch("type");
  const watchedAmount = watch("amount");

  const typeOptions = [
    { value: "subscription", label: "Abonelik", icon: "🔄", description: "Netflix, Spotify gibi abonelikler" },
    { value: "salary", label: "Maaş", icon: "💰", description: "Maaş ödemesi hatırlatması" },
    { value: "bill", label: "Fatura", icon: "📄", description: "Elektrik, su, internet faturaları" },
  ];

  const getTypeInfo = (type: string) => {
    return typeOptions.find(option => option.value === type);
  };

  const onSubmit = async (data: ReminderFormValues) => {
    setServerError(null);
    setSuccessMessage(null);
    
    const user = await supabase.auth.getUser();
    if (!user.data.user) {
      setServerError("Kullanıcı oturumu bulunamadı.");
      return;
    }

    try {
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
          setSuccessMessage("Hatırlatma başarıyla güncellendi!");
          setTimeout(() => {
            onSuccess?.();
            router.push("/reminders");
          }, 1500);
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
          setSuccessMessage("Hatırlatma başarıyla oluşturuldu!");
          reset();
          setTimeout(() => {
            onSuccess?.();
            router.push("/reminders");
          }, 1500);
        }
      }
    } catch (error) {
      console.error('Form submission error:', error);
      setServerError("Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.");
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Title Field */}
        <div className="space-y-2">
          <label htmlFor="title" className="block text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <span className="text-lg">📝</span>
            Hatırlatma Başlığı
          </label>
          <input
            id="title"
            type="text"
            placeholder="Örn: Netflix Aboneliği, Elektrik Faturası"
            className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.title 
                ? 'border-red-300 bg-red-50 dark:bg-red-900/20' 
                : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-500'
            }`}
            {...register("title")}
          />
          {errors.title && (
            <p className="text-red-500 text-sm flex items-center gap-1">
              <span>⚠️</span>
              {errors.title.message}
            </p>
          )}
        </div>

        {/* Type Field */}
        <div className="space-y-3">
          <label htmlFor="type" className="block text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <span className="text-lg">🏷️</span>
            Hatırlatma Türü
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {typeOptions.map((option) => (
              <label
                key={option.value}
                className={`relative cursor-pointer rounded-xl border-2 p-4 transition-all duration-200 hover:shadow-md ${
                  watchedType === option.value
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md'
                    : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-500'
                }`}
              >
                <input
                  type="radio"
                  value={option.value}
                  className="sr-only"
                  {...register("type")}
                />
                <div className="text-center">
                  <span className="text-3xl mb-2 block">{option.icon}</span>
                  <div className="font-semibold text-gray-900 dark:text-white">{option.label}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{option.description}</div>
                </div>
                {watchedType === option.value && (
                  <div className="absolute top-2 right-2 text-blue-500">
                    <span className="text-lg">✓</span>
                  </div>
                )}
              </label>
            ))}
          </div>
          {errors.type && (
            <p className="text-red-500 text-sm flex items-center gap-1">
              <span>⚠️</span>
              {errors.type.message}
            </p>
          )}
        </div>

        {/* Amount Field */}
        <div className="space-y-2">
          <label htmlFor="amount" className="block text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <span className="text-lg">💰</span>
            Tutar (₺)
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 font-semibold">
              ₺
            </span>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              className={`w-full pl-8 pr-4 py-3 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.amount 
                  ? 'border-red-300 bg-red-50 dark:bg-red-900/20' 
                  : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-500'
              }`}
              {...register("amount", { valueAsNumber: true })}
            />
          </div>
          {watchedAmount && watchedAmount > 0 && (
            <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
              <span>💡</span>
              Tutar: {watchedAmount.toLocaleString()} TL
            </p>
          )}
          {errors.amount && (
            <p className="text-red-500 text-sm flex items-center gap-1">
              <span>⚠️</span>
              {errors.amount.message}
            </p>
          )}
        </div>

        {/* Due Date Field */}
        <div className="space-y-2">
          <label htmlFor="due_date" className="block text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <span className="text-lg">📅</span>
            Vade Tarihi
          </label>
          <input
            id="due_date"
            type="date"
            min={new Date().toISOString().split('T')[0]}
            className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.due_date 
                ? 'border-red-300 bg-red-50 dark:bg-red-900/20' 
                : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-500'
            }`}
            {...register("due_date")}
          />
          {errors.due_date && (
            <p className="text-red-500 text-sm flex items-center gap-1">
              <span>⚠️</span>
              {errors.due_date.message}
            </p>
          )}
        </div>

        {/* Recurring Field */}
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-200 dark:border-gray-600">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              id="recurring"
              type="checkbox"
              className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              {...register("recurring")}
            />
            <div>
              <span className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <span className="text-lg">🔄</span>
                Tekrarlayan Hatırlatma
              </span>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                Bu hatırlatma her ay otomatik olarak tekrarlanacak
              </p>
            </div>
          </label>
        </div>

        {/* Messages */}
        {serverError && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <span className="text-lg">❌</span>
              <span className="font-medium">{serverError}</span>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
              <span className="text-lg">✅</span>
              <span className="font-medium">{successMessage}</span>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 px-6 py-3 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200"
          >
            İptal
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
              isSubmitting
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl transform hover:scale-105'
            } text-white`}
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Kaydediliyor...
              </>
            ) : (
              <>
                <span className="text-lg">{reminder ? '✏️' : '➕'}</span>
                {reminder ? 'Hatırlatmayı Güncelle' : 'Hatırlatma Oluştur'}
              </>
            )}
          </button>
        </div>

        {/* Form Preview */}
        {watchedType && (
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2 flex items-center gap-2">
              <span className="text-lg">👀</span>
              Önizleme
            </h4>
            <div className="text-sm text-blue-800 dark:text-blue-200">
              <p><strong>Tür:</strong> {getTypeInfo(watchedType)?.label} {getTypeInfo(watchedType)?.icon}</p>
              {watchedAmount && <p><strong>Tutar:</strong> ₺{watchedAmount.toLocaleString()}</p>}
            </div>
          </div>
        )}
      </form>
    </div>
  );
}