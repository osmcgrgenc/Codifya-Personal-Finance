'use client';

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { AccountService } from "@/services/accountService";
import { AccountList } from "@/components/lists/AccountList";
import { useAuth } from "@/hooks/useAuth";
import { Account } from "@/types/account";
import Link from "next/link";

interface AccountStats {
  totalBalance: number;
  totalAccounts: number;
  positiveBalance: number;
  negativeBalance: number;
  accountsByType: Record<string, number>;
}

type FilterType = 'all' | 'wallet' | 'bank' | 'credit_card' | 'multinet';

export default function AccountsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [filteredAccounts, setFilteredAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<AccountStats>({
    totalBalance: 0,
    totalAccounts: 0,
    positiveBalance: 0,
    negativeBalance: 0,
    accountsByType: {},
  });
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  const loadAccounts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const userAccounts = await AccountService.getUserAccounts(user!.id);
      setAccounts(userAccounts || []);
      calculateStats(userAccounts || []);
    } catch (error) {
      console.error('Error loading accounts:', error);
      setError('Hesaplar yüklenirken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const filterAccounts = useCallback(() => {
    if (activeFilter === 'all') {
      setFilteredAccounts(accounts);
    } else {
      setFilteredAccounts(accounts.filter(account => account.type === activeFilter));
    }
  }, [accounts, activeFilter]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login");
      return;
    }

    if (user) {
      loadAccounts();
    }
  }, [user, loading, router, loadAccounts]);

  useEffect(() => {
    filterAccounts();
  }, [filterAccounts]);

  const calculateStats = (accountList: Account[]) => {
    const totalBalance = accountList.reduce((sum, account) => sum + account.balance, 0);
    const positiveBalance = accountList
      .filter(account => account.balance > 0)
      .reduce((sum, account) => sum + account.balance, 0);
    const negativeBalance = accountList
      .filter(account => account.balance < 0)
      .reduce((sum, account) => sum + Math.abs(account.balance), 0);
    
    const accountsByType = accountList.reduce((acc, account) => {
      acc[account.type] = (acc[account.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    setStats({
      totalBalance,
      totalAccounts: accountList.length,
      positiveBalance,
      negativeBalance,
      accountsByType,
    });
  };

  const getTypeDisplayName = (type: string) => {
    const typeNames: Record<string, string> = {
      wallet: 'Cüzdan',
      bank: 'Banka Hesabı',
      credit_card: 'Kredi Kartı',
      multinet: 'Multinet',
    };
    return typeNames[type] || type;
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      wallet: '👛',
      bank: '🏦',
      credit_card: '💳',
      multinet: '🍽️',
    };
    return icons[type] || '💼';
  };

  const filters = [
    { key: 'all' as FilterType, label: 'Tümü', count: stats.totalAccounts },
    { key: 'wallet' as FilterType, label: 'Cüzdan', count: stats.accountsByType.wallet || 0 },
    { key: 'bank' as FilterType, label: 'Banka Hesabı', count: stats.accountsByType.bank || 0 },
    { key: 'credit_card' as FilterType, label: 'Kredi Kartı', count: stats.accountsByType.credit_card || 0 },
    { key: 'multinet' as FilterType, label: 'Multinet', count: stats.accountsByType.multinet || 0 },
  ];

  if (loading || isLoading) {
    return (
      <MainLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            ))}
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="text-6xl mb-4">😞</div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Bir hata oluştu
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {error}
            </p>
            <button 
              onClick={loadAccounts}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Tekrar Dene
            </button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Hesaplarım
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Finansal hesaplarınızı yönetin ve takip edin
            </p>
          </div>
          <Link 
            href="/accounts/new" 
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <span className="text-xl">➕</span>
            Hesap Ekle
          </Link>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 dark:text-blue-400 text-sm font-medium">Toplam Bakiye</p>
                <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                  ₺{stats.totalBalance.toLocaleString()}
                </p>
              </div>
              <div className="text-3xl">💰</div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl p-6 border border-green-200 dark:border-green-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-600 dark:text-green-400 text-sm font-medium">Pozitif Bakiye</p>
                <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                  ₺{stats.positiveBalance.toLocaleString()}
                </p>
              </div>
              <div className="text-3xl">📈</div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 rounded-xl p-6 border border-red-200 dark:border-red-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-600 dark:text-red-400 text-sm font-medium">Borç Toplamı</p>
                <p className="text-2xl font-bold text-red-900 dark:text-red-100">
                  ₺{stats.negativeBalance.toLocaleString()}
                </p>
              </div>
              <div className="text-3xl">📉</div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-600 dark:text-purple-400 text-sm font-medium">Toplam Hesap</p>
                <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                  {stats.totalAccounts}
                </p>
              </div>
              <div className="text-3xl">🏦</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        {accounts.length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <span className="text-xl">🔍</span>
              Hesap Türü Filtresi
            </h3>
            <div className="flex flex-wrap gap-3">
              {filters.map((filter) => (
                <button
                  key={filter.key}
                  onClick={() => setActiveFilter(filter.key)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all duration-200 ${
                    activeFilter === filter.key
                      ? 'bg-blue-600 text-white border-blue-600 shadow-lg'
                      : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <span>{getTypeIcon(filter.key)}</span>
                  <span className="font-medium">{filter.label}</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    activeFilter === filter.key
                      ? 'bg-white/20 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}>
                    {filter.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Accounts List */}
        {accounts.length > 0 ? (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {activeFilter === 'all' 
                  ? `Tüm Hesaplar (${filteredAccounts.length})` 
                  : `${getTypeDisplayName(activeFilter)} Hesapları (${filteredAccounts.length})`
                }
              </h2>
              {filteredAccounts.length > 0 && (
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Toplam: ₺{filteredAccounts.reduce((sum, account) => sum + account.balance, 0).toLocaleString()}
                </div>
              )}
            </div>
            
            {filteredAccounts.length > 0 ? (
              <AccountList
                accounts={filteredAccounts}
                showActions={true}
              />
            ) : (
              <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="text-6xl mb-4">{getTypeIcon(activeFilter)}</div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {getTypeDisplayName(activeFilter)} hesabı bulunamadı
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-4">
                  Bu türde henüz bir hesap eklenmemiş.
                </p>
                <Link 
                  href="/accounts/new" 
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <span>➕</span>
                  {getTypeDisplayName(activeFilter)} Hesabı Ekle
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-16 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl border border-blue-200 dark:border-blue-800">
            <div className="text-8xl mb-6">🏦</div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Henüz hesap eklenmemiş
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
              Finansal durumunuzu takip etmek için ilk hesabınızı ekleyin. 
              Banka hesapları, kredi kartları ve yatırım hesaplarınızı buradan yönetebilirsiniz.
            </p>
            <div className="space-y-4">
              <Link 
                href="/accounts/new" 
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl text-lg font-semibold"
              >
                <span className="text-xl">➕</span>
                İlk Hesabını Ekle
              </Link>
              <div className="flex flex-wrap justify-center gap-4 mt-6">
                 <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                   <span>🏦</span>
                   <span>Banka Hesapları</span>
                 </div>
                 <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                   <span>💳</span>
                   <span>Kredi Kartları</span>
                 </div>
                 <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                   <span>👛</span>
                   <span>Cüzdanlar</span>
                 </div>
                 <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                   <span>🍽️</span>
                   <span>Multinet Kartları</span>
                 </div>
               </div>
            </div>
          </div>
        )}

        {/* Quick Tips */}
        {accounts.length > 0 && (
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-xl p-6 border border-yellow-200 dark:border-yellow-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="text-xl">💡</span>
              İpuçları
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700 dark:text-gray-300">
              <div className="flex items-start gap-2">
                <span className="text-green-500">✓</span>
                <span>Hesaplarınızı düzenli olarak güncelleyin</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-500">✓</span>
                <span>Farklı hesap türlerini kullanarak organize olun</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-500">✓</span>
                <span>Borçlu hesaplarınızı takip edin</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-500">✓</span>
                <span>Yatırım hesaplarınızı ayrı tutun</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}