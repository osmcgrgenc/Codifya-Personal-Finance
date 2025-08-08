'use client';

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { ReminderService } from "@/services/reminderService";
import { Reminder } from "@/types/reminder";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";

interface ReminderStats {
  total: number;
  completed: number;
  overdue: number;
  upcoming: number;
  totalAmount: number;
  overdueAmount: number;
}

export default function RemindersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [stats, setStats] = useState<ReminderStats | null>(null);
  const [filteredReminders, setFilteredReminders] = useState<Reminder[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'completed' | 'overdue'>('all');
  const [activeTypeFilter, setActiveTypeFilter] = useState<'all' | 'subscription' | 'salary' | 'bill'>('all');
  const [isLoading, setIsLoading] = useState(true);

  const loadReminders = useCallback(async () => {
    try {
      setIsLoading(true);
      const [remindersData, statsData] = await Promise.all([
        ReminderService.getUserReminders(user!.id),
        ReminderService.getReminderStats(user!.id)
      ]);
      
      setReminders(remindersData || []);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading reminders:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login");
      return;
    }

    if (user) {
      loadReminders();
    }
  }, [user, loading, router, loadReminders]);

  useEffect(() => {
    let filtered = reminders;

    // Status filter
    if (activeFilter === 'pending') {
      filtered = filtered.filter(r => !r.is_completed && new Date(r.due_date) >= new Date());
    } else if (activeFilter === 'completed') {
      filtered = filtered.filter(r => r.is_completed);
    } else if (activeFilter === 'overdue') {
      filtered = filtered.filter(r => !r.is_completed && new Date(r.due_date) < new Date());
    }

    // Type filter
    if (activeTypeFilter !== 'all') {
      filtered = filtered.filter(r => r.type === activeTypeFilter);
    }

    setFilteredReminders(filtered);
  }, [reminders, activeFilter, activeTypeFilter]);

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

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return `${Math.abs(diffDays)} gün gecikmiş`;
    if (diffDays === 0) return "Bugün";
    if (diffDays === 1) return "Yarın";
    return `${diffDays} gün kaldı`;
  };

  const markAsCompleted = async (reminderId: string) => {
    try {
      await ReminderService.markAsCompleted(reminderId, user!.id);
      await loadReminders();
    } catch (error) {
      console.error('Error marking reminder as completed:', error);
    }
  };

  if (loading || isLoading) {
    return (
      <MainLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            ))}
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Hatırlatmalar
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Ödemelerinizi ve gelirlerinizi takip edin
            </p>
          </div>
          <Link 
            href="/reminders/new" 
            className="btn btn-primary flex items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <span className="text-lg">+</span>
            Hatırlatma Ekle
          </Link>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-6 border border-blue-200 dark:border-blue-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 dark:text-blue-400 text-sm font-medium">Toplam</p>
                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{stats.total}</p>
                </div>
                <div className="text-3xl">📋</div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl p-6 border border-green-200 dark:border-green-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 dark:text-green-400 text-sm font-medium">Tamamlanan</p>
                  <p className="text-2xl font-bold text-green-700 dark:text-green-300">{stats.completed}</p>
                </div>
                <div className="text-3xl">✅</div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 rounded-xl p-6 border border-red-200 dark:border-red-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-600 dark:text-red-400 text-sm font-medium">Gecikmiş</p>
                  <p className="text-2xl font-bold text-red-700 dark:text-red-300">{stats.overdue}</p>
                </div>
                <div className="text-3xl">⚠️</div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl p-6 border border-purple-200 dark:border-purple-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-600 dark:text-purple-400 text-sm font-medium">Toplam Tutar</p>
                  <p className="text-xl font-bold text-purple-700 dark:text-purple-300">₺{stats.totalAmount.toLocaleString()}</p>
                </div>
                <div className="text-3xl">💰</div>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Durum Filtresi</h3>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'all', label: 'Tümü', icon: '📋' },
                  { key: 'pending', label: 'Bekleyen', icon: '⏳' },
                  { key: 'completed', label: 'Tamamlanan', icon: '✅' },
                  { key: 'overdue', label: 'Gecikmiş', icon: '⚠️' }
                ].map(filter => (
                  <button
                    key={filter.key}
                    onClick={() => setActiveFilter(filter.key as 'all' | 'pending' | 'completed' | 'overdue')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                      activeFilter === filter.key
                        ? 'bg-blue-500 text-white shadow-md'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    <span>{filter.icon}</span>
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Tür Filtresi</h3>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'all', label: 'Tümü', icon: '📋' },
                  { key: 'subscription', label: 'Abonelik', icon: '🔄' },
                  { key: 'salary', label: 'Maaş', icon: '💰' },
                  { key: 'bill', label: 'Fatura', icon: '📄' }
                ].map(filter => (
                  <button
                    key={filter.key}
                    onClick={() => setActiveTypeFilter(filter.key as 'all' | 'subscription' | 'salary' | 'bill')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                      activeTypeFilter === filter.key
                        ? 'bg-purple-500 text-white shadow-md'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    <span>{filter.icon}</span>
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Reminders Grid */}
        {filteredReminders && filteredReminders.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReminders.map((reminder: Reminder) => (
              <div
                key={reminder.id}
                className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-200 group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{typeIcons[reminder.type]}</span>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {reminder.title}
                      </h3>
                      <span className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full text-gray-600 dark:text-gray-400">
                        {typeLabels[reminder.type]}
                      </span>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(reminder)}`}>
                    {getStatusText(reminder)}
                  </span>
                </div>
                
                <div className="space-y-3">
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    ₺{reminder.amount.toLocaleString()}
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <span>📅</span>
                    <span>Vade: {new Date(reminder.due_date).toLocaleDateString('tr-TR')}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <span>⏰</span>
                    <span className={`font-medium ${
                      new Date(reminder.due_date) < new Date() 
                        ? 'text-red-600 dark:text-red-400' 
                        : 'text-blue-600 dark:text-blue-400'
                    }`}>
                      {getDaysUntilDue(reminder.due_date)}
                    </span>
                  </div>
                  
                  {reminder.recurring && (
                    <div className="flex items-center gap-2 text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full">
                      <span>🔄</span>
                      Tekrarlayan
                    </div>
                  )}
                </div>
                
                <div className="mt-6 flex gap-2">
                  <Link
                    href={`/reminders/${reminder.id}`}
                    className="flex-1 btn btn-sm btn-outline hover:scale-105 transition-transform"
                  >
                    ✏️ Düzenle
                  </Link>
                  {!reminder.is_completed && (
                    <button
                      onClick={() => markAsCompleted(reminder.id)}
                      className="btn btn-sm bg-green-500 hover:bg-green-600 text-white border-green-500 hover:border-green-600 hover:scale-105 transition-transform"
                    >
                      ✅ Tamamla
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              {activeFilter === 'all' ? 'Henüz hatırlatma eklenmemiş' : 'Bu filtrede hatırlatma bulunamadı'}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {activeFilter === 'all' 
                ? 'İlk hatırlatmanızı ekleyerek başlayın'
                : 'Farklı bir filtre seçerek tekrar deneyin'
              }
            </p>
            {activeFilter === 'all' ? (
              <Link 
                href="/reminders/new" 
                className="btn btn-primary inline-flex items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <span className="text-lg">+</span>
                İlk Hatırlatmanı Ekle
              </Link>
            ) : (
              <button
                onClick={() => {
                  setActiveFilter('all');
                  setActiveTypeFilter('all');
                }}
                className="btn btn-outline"
              >
                Filtreleri Temizle
              </button>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
}