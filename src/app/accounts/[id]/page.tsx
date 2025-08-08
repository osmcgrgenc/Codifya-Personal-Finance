'use client';

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { AccountService } from "@/services/accountService";
import { AccountForm } from "@/components/forms/AccountForm";
import { useAuth } from "@/hooks/useAuth";
import { Account } from "@/types/account";
import Link from "next/link";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditAccountPage({ params }: PageProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);

  useEffect(() => {
    const resolveParams = async () => {
      const resolvedParams = await params;
      setAccountId(resolvedParams.id);
    };
    resolveParams();
  }, [params]);

  const loadAccount = useCallback(async () => {
    if (!user?.id || !accountId) return;
    
    try {
      setIsLoading(true);
      setError(null);
      const accountData = await AccountService.getAccountById(accountId, user.id);
      if (!accountData) {
        router.push('/accounts');
        return;
      }
      setAccount(accountData);
    } catch (error) {
      console.error('Error loading account:', error);
      setError('Hesap bilgileri yüklenirken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [user, accountId, router]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login");
      return;
    }

    if (user?.id && accountId) {
      loadAccount();
    }
  }, [user, loading, router, accountId, loadAccount]);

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

  const handleAccountUpdate = (updatedAccount: Account) => {
    setAccount(updatedAccount);
  };

  const handleDeleteAccount = async () => {
    if (!account?.id || !user?.id) return;
    
    if (confirm('Bu hesabı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.')) {
      try {
        await AccountService.deleteAccount(account.id, user.id);
        router.push('/accounts');
      } catch (error) {
        console.error('Error deleting account:', error);
        alert('Hesap silinirken bir hata oluştu');
      }
    }
  };

  if (loading || isLoading) {
    return (
      <MainLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          <div className="max-w-2xl space-y-4">
            <div className="h-96 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error || !account) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="text-6xl mb-4">😞</div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              {error ? 'Bir hata oluştu' : 'Hesap Bulunamadı'}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {error || 'Aradığınız hesap bulunamadı veya erişim yetkiniz yok.'}
            </p>
            <div className="space-x-4">
              <button 
                onClick={loadAccount}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Tekrar Dene
              </button>
              <Link 
                href="/accounts"
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Hesaplara Dön
              </Link>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <Link 
              href="/accounts" 
              className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <span className="text-xl">←</span>
              Hesaplara Dön
            </Link>
          </div>
          
          <div className="text-center">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Hesap Düzenle
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {account.name} hesabının bilgilerini güncelleyin
            </p>
          </div>
        </div>

        {/* Account Info Card */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-4xl">{getTypeIcon(account.type)}</div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {account.name}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {getTypeDisplayName(account.type)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 dark:text-gray-400">Mevcut Bakiye</p>
              <p className={`text-2xl font-bold ${
                account.balance >= 0 
                  ? 'text-green-600 dark:text-green-400' 
                  : 'text-red-600 dark:text-red-400'
              }`}>
                ₺{account.balance.toLocaleString()}
              </p>
            </div>
          </div>
          
          {account.description && (
            <div className="mt-4 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                <span className="font-medium">Açıklama:</span> {account.description}
              </p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl mb-2">📊</div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">İşlem Geçmişi</h4>
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">Bu hesabın tüm işlemlerini görün</p>
            <Link 
              href={`/transactions?account=${account.id}`}
              className="text-xs px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
            >
              Görüntüle
            </Link>
          </div>
          
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl mb-2">💸</div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Hızlı İşlem</h4>
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">Bu hesaba yeni işlem ekleyin</p>
            <Link 
              href={`/transactions/new?account=${account.id}`}
              className="text-xs px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors"
            >
              İşlem Ekle
            </Link>
          </div>
          
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-2xl mb-2">🗑️</div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Hesabı Sil</h4>
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">Bu hesabı kalıcı olarak silin</p>
            <button 
              onClick={handleDeleteAccount}
              className="text-xs px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
            >
              Sil
            </button>
          </div>
        </div>

        {/* Form Container */}
        <div className="max-w-2xl mx-auto">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <span className="text-2xl">✏️</span>
                Hesap Bilgilerini Düzenle
              </h2>
              <p className="text-blue-100 mt-1">
                Aşağıdaki formu kullanarak hesap bilgilerini güncelleyin
              </p>
            </div>
            <div className="p-6">
              <AccountForm 
                account={account} 
                onSuccess={handleAccountUpdate}
              />
            </div>
          </div>
        </div>

        {/* Account History */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="text-xl">📅</span>
            Hesap Geçmişi
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Oluşturulma Tarihi:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {new Date(account.created_at).toLocaleDateString('tr-TR')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Son Güncelleme:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {new Date(account.updated_at).toLocaleDateString('tr-TR')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Para Birimi:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {account.currency || 'TL'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Hesap ID:</span>
              <span className="font-mono text-xs text-gray-500 dark:text-gray-400">
                {account.id}
              </span>
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-xl p-6 border border-yellow-200 dark:border-yellow-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <span className="text-xl">💡</span>
            Düzenleme İpuçları
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700 dark:text-gray-300">
            <div className="flex items-start gap-2">
              <span className="text-green-500">✓</span>
              <span>Hesap adını değiştirmek işlem geçmişini etkilemez</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-green-500">✓</span>
              <span>Bakiye değişikliği otomatik işlem oluşturur</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-yellow-500">⚠️</span>
              <span>Hesap türünü değiştirmek dikkatli yapılmalıdır</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-red-500">⚠️</span>
              <span>Hesap silme işlemi geri alınamaz</span>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}