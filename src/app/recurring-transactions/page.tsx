'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { RecurringTransactionService } from '@/services/recurringTransactionService';
import { RecurringTransaction, FREQUENCY_OPTIONS, RECURRING_TYPE_OPTIONS } from '@/types/recurringTransaction';

export default function RecurringTransactionsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [recurringTransactions, setRecurringTransactions] = useState<RecurringTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [stats, setStats] = useState({
    totalActive: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    nextPayments: [] as RecurringTransaction[]
  });

  // Load recurring transactions
  const loadRecurringTransactions = useCallback(async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const data = await RecurringTransactionService.getRecurringTransactions(user.id);
      setRecurringTransactions(data);
      
      // Calculate stats
      const active = data.filter(rt => rt.is_active);
      const monthlyIncome = active
        .filter(rt => rt.type === 'INCOME' || rt.type === 'SALARY')
        .reduce((sum, rt) => sum + rt.amount, 0);
      const monthlyExpenses = active
        .filter(rt => rt.type === 'EXPENSE' || rt.type === 'SUBSCRIPTION' || rt.type === 'LOAN_PAYMENT')
        .reduce((sum, rt) => sum + rt.amount, 0);
      
      // Get next 5 payments
      const nextPayments = active
        .sort((a, b) => new Date(a.next_execution_date).getTime() - new Date(b.next_execution_date).getTime())
        .slice(0, 5);

      setStats({
        totalActive: active.length,
        monthlyIncome,
        monthlyExpenses,
        nextPayments
      });
    } catch (error) {
      console.error('Error loading recurring transactions:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadRecurringTransactions();
  }, [loadRecurringTransactions]);

  // Process all recurring transactions
  const handleProcessAll = async () => {
    if (!user?.id) return;

    try {
      setProcessing(true);
      const result = await RecurringTransactionService.processAllRecurringTransactions();
      alert(`${result.processed_count} işlem başarıyla oluşturuldu. ${result.failed_count} işlem başarısız.`);
      await loadRecurringTransactions();
    } catch (error) {
      console.error('Error processing recurring transactions:', error);
      alert('İşlemler oluşturulurken bir hata oluştu.');
    } finally {
      setProcessing(false);
    }
  };

  // Execute single recurring transaction
  const handleExecuteNow = async (recurringTransaction: RecurringTransaction) => {
    if (!user?.id) return;

    try {
      await RecurringTransactionService.executeRecurringTransactionNow(recurringTransaction.id, user.id);
      alert('İşlem başarıyla oluşturuldu!');
      await loadRecurringTransactions();
    } catch (error) {
      console.error('Error executing recurring transaction:', error);
      alert('İşlem oluşturulurken bir hata oluştu.');
    }
  };

  // Delete recurring transaction
  const handleDelete = async (recurringTransaction: RecurringTransaction) => {
    if (!confirm('Bu tekrarlayan işlemi silmek istediğinizden emin misiniz?')) return;
    if (!user?.id) return;

    try {
      await RecurringTransactionService.deleteRecurringTransaction(recurringTransaction.id, user.id);
      await loadRecurringTransactions();
    } catch (error) {
      console.error('Error deleting recurring transaction:', error);
      alert('Silme işlemi sırasında bir hata oluştu.');
    }
  };

  // Filter transactions
  const filteredTransactions = recurringTransactions.filter(rt => {
    if (filter === 'active' && !rt.is_active) return false;
    if (filter === 'inactive' && rt.is_active) return false;
    if (typeFilter !== 'all' && rt.type !== typeFilter) return false;
    return true;
  });

  const getTypeInfo = (type: string) => {
    return RECURRING_TYPE_OPTIONS.find(option => option.value === type);
  };

  const getFrequencyInfo = (frequency: string) => {
    return FREQUENCY_OPTIONS.find(option => option.value === frequency);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('tr-TR') + ' ₺';
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    router.push('/auth/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
          <div className="flex items-center space-x-4 mb-4 lg:mb-0">
            <div className="bg-blue-100 p-3 rounded-xl">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Tekrarlayan İşlemler</h1>
              <p className="text-gray-600">Düzenli gelir ve giderlerinizi yönetin</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleProcessAll}
              disabled={processing}
              className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {processing ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  İşleniyor...
                </div>
              ) : (
                'Tümünü İşle'
              )}
            </button>
            
            <button
              onClick={() => router.push('/recurring-transactions/new')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
            >
              + Yeni Ekle
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Aktif İşlemler</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalActive}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Aylık Gelir</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.monthlyIncome)}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Aylık Gider</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(stats.monthlyExpenses)}</p>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Net Fark</p>
                <p className={`text-2xl font-bold ${stats.monthlyIncome - stats.monthlyExpenses >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(stats.monthlyIncome - stats.monthlyExpenses)}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${stats.monthlyIncome - stats.monthlyExpenses >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                <svg className={`w-6 h-6 ${stats.monthlyIncome - stats.monthlyExpenses >= 0 ? 'text-green-600' : 'text-red-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Durum:</label>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as 'all' | 'active' | 'inactive')}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Tümü</option>
                  <option value="active">Aktif</option>
                  <option value="inactive">Pasif</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Tür:</label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Tümü</option>
                  {RECURRING_TYPE_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-sm text-gray-600">
              {filteredTransactions.length} işlem gösteriliyor
            </div>
          </div>
        </div>

        {/* Recurring Transactions List */}
        {loading ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-3"></div>
              <span className="text-gray-600">Tekrarlayan işlemler yükleniyor...</span>
            </div>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz tekrarlayan işlem yok</h3>
            <p className="text-gray-600 mb-6">
              Düzenli gelir ve giderlerinizi takip etmek için ilk tekrarlayan işleminizi oluşturun.
            </p>
            <button
              onClick={() => router.push('/recurring-transactions/new')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
            >
              İlk İşlemi Oluştur
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTransactions.map((recurringTransaction) => {
              const typeInfo = getTypeInfo(recurringTransaction.type);
              const frequencyInfo = getFrequencyInfo(recurringTransaction.frequency);
              
              return (
                <div
                  key={recurringTransaction.id}
                  className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-start space-x-4 mb-4 lg:mb-0">
                      <div className="bg-gray-100 p-3 rounded-lg">
                        <span className="text-2xl">{typeInfo?.icon}</span>
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {recurringTransaction.title}
                          </h3>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            recurringTransaction.is_active 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {recurringTransaction.is_active ? 'Aktif' : 'Pasif'}
                          </span>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center">
                            <span className="mr-1">{typeInfo?.icon}</span>
                            {typeInfo?.label}
                          </span>
                          <span>•</span>
                          <span>{frequencyInfo?.description}</span>
                          <span>•</span>
                          <span>Sonraki: {formatDate(recurringTransaction.next_execution_date)}</span>
                          {recurringTransaction.category && (
                            <>
                              <span>•</span>
                              <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                                {recurringTransaction.category}
                              </span>
                            </>
                          )}
                        </div>
                        
                        {recurringTransaction.description && (
                          <p className="text-sm text-gray-600 mt-2">
                            {recurringTransaction.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:items-center lg:space-x-4">
                      <div className="text-right mb-4 lg:mb-0">
                        <p className={`text-2xl font-bold ${
                          recurringTransaction.type === 'INCOME' || recurringTransaction.type === 'SALARY'
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}>
                          {recurringTransaction.type === 'INCOME' || recurringTransaction.type === 'SALARY' ? '+' : '-'}
                          {formatCurrency(recurringTransaction.amount)}
                        </p>
                        <p className="text-sm text-gray-600">
                          {frequencyInfo?.description}
                        </p>
                      </div>

                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleExecuteNow(recurringTransaction)}
                          className="bg-green-100 text-green-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200"
                          title="Şimdi İşle"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M19 10a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </button>
                        
                        <button
                          onClick={() => router.push(`/recurring-transactions/${recurringTransaction.id}/edit`)}
                          className="bg-blue-100 text-blue-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
                          title="Düzenle"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        
                        <button
                          onClick={() => handleDelete(recurringTransaction)}
                          className="bg-red-100 text-red-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-all duration-200"
                          title="Sil"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}