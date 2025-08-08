'use client';

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { ReminderForm } from "@/components/forms/ReminderForm";
import { ReminderService } from "@/services/reminderService";
import { Reminder } from "@/types/reminder";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";

interface ReminderEditPageProps {
  params: Promise<{ id: string }>;
}

export default function ReminderEditPage({ params }: ReminderEditPageProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [reminder, setReminder] = useState<Reminder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [id, setId] = useState<string>('');

  useEffect(() => {
    const getParams = async () => {
      const resolvedParams = await params;
      setId(resolvedParams.id);
    };
    getParams();
  }, [params]);

  const loadReminder = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const reminderData = await ReminderService.getReminderById(id, user!.id);
      
      if (!reminderData) {
        setError('Hatırlatma bulunamadı');
        return;
      }
      
      setReminder(reminderData);
    } catch (error) {
      console.error('Error loading reminder:', error);
      setError('Hatırlatma yüklenirken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login");
      return;
    }

    if (user && id) {
      loadReminder();
    }
  }, [user, loading, router, id, loadReminder]);

  const deleteReminder = async () => {
    if (!reminder || !user) return;
    
    const confirmed = window.confirm('Bu hatırlatmayı silmek istediğinizden emin misiniz?');
    if (!confirmed) return;

    try {
      await ReminderService.deleteReminder(reminder.id, user.id);
      router.push('/reminders');
    } catch (error) {
      console.error('Error deleting reminder:', error);
      alert('Hatırlatma silinirken bir hata oluştu');
    }
  };

  const toggleCompleted = async () => {
    if (!reminder || !user) return;

    try {
      if (reminder.is_completed) {
        await ReminderService.markAsIncomplete(reminder.id, user.id);
      } else {
        await ReminderService.markAsCompleted(reminder.id, user.id);
      }
      await loadReminder();
    } catch (error) {
      console.error('Error toggling reminder status:', error);
      alert('Hatırlatma durumu güncellenirken bir hata oluştu');
    }
  };

  const getStatusColor = (reminder: Reminder) => {
    if (reminder.is_completed) return "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200";
    if (new Date(reminder.due_date) < new Date()) return "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200";
    return "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200";
  };

  const getStatusText = (reminder: Reminder) => {
    if (reminder.is_completed) return "Tamamlandı";
    if (new Date(reminder.due_date) < new Date()) return "Gecikmiş";
    return "Bekliyor";
  };

  const typeLabels = {
    subscription: "Abonelik",
    salary: "Maaş",
    bill: "Fatura",
  } as const;

  const typeIcons = {
    subscription: "🔄",
    salary: "💰",
    bill: "📄",
  } as const;

  if (loading || isLoading) {
    return (
      <MainLayout>
        <div className="animate-pulse space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-10 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
            <div className="h-8 w-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          <div className="h-96 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
        </div>
      </MainLayout>
    );
  }

  if (error || !reminder) {
    return (
      <MainLayout>
        <div className="text-center py-16">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            {error || 'Hatırlatma Bulunamadı'}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Aradığınız hatırlatma mevcut değil veya erişim izniniz bulunmuyor.
          </p>
          <Link href="/reminders" className="btn btn-primary">
            Hatırlatmalara Dön
          </Link>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <Link 
            href="/reminders" 
            className="btn btn-ghost hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 flex items-center gap-2"
          >
            <span className="text-lg">←</span>
            Geri
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Hatırlatma Düzenle
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {reminder.title} - {typeLabels[reminder.type]}
            </p>
          </div>
        </div>

        {/* Reminder Info Card */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <span className="text-4xl">{typeIcons[reminder.type]}</span>
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {reminder.title}
                </h2>
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-2xl font-bold text-gray-900 dark:text-white">
                    ₺{reminder.amount.toLocaleString()}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(reminder)}`}>
                    {getStatusText(reminder)}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={toggleCompleted}
                className={`btn btn-sm ${
                  reminder.is_completed 
                    ? 'bg-yellow-500 hover:bg-yellow-600 text-white border-yellow-500' 
                    : 'bg-green-500 hover:bg-green-600 text-white border-green-500'
                } transition-all duration-200`}
              >
                {reminder.is_completed ? '↩️ Geri Al' : '✅ Tamamla'}
              </button>
              <button
                onClick={deleteReminder}
                className="btn btn-sm bg-red-500 hover:bg-red-600 text-white border-red-500 transition-all duration-200"
              >
                🗑️ Sil
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <span>📅</span>
              <span>Vade: {new Date(reminder.due_date).toLocaleDateString('tr-TR')}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <span>🏷️</span>
              <span>Tür: {typeLabels[reminder.type]}</span>
            </div>
            {reminder.recurring && (
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <span>🔄</span>
                <span>Tekrarlayan</span>
              </div>
            )}
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 px-6 py-4 border-b border-gray-200 dark:border-gray-600">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <span className="text-xl">✏️</span>
              Hatırlatma Bilgilerini Düzenle
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Aşağıdaki formu kullanarak hatırlatma bilgilerini güncelleyebilirsiniz
            </p>
          </div>
          
          <div className="p-6">
            <ReminderForm reminder={reminder} />
          </div>
        </div>

        {/* Action History */}
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="text-xl">📊</span>
            Hatırlatma Geçmişi
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <span>📅</span>
              <span>Oluşturulma: {new Date(reminder.created_at).toLocaleDateString('tr-TR')}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <span>🔄</span>
              <span>Son Güncelleme: {new Date(reminder.updated_at).toLocaleDateString('tr-TR')}</span>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}