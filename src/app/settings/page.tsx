'use client';

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

interface UserStats {
  accountsCount: number;
  transactionsCount: number;
  remindersCount: number;
  totalBalance: number;
}

export default function SettingsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [userStats, setUserStats] = useState<UserStats>({
    accountsCount: 0,
    transactionsCount: 0,
    remindersCount: 0,
    totalBalance: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const loadUserStats = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Hesap sayısı ve toplam bakiye
      const { data: accounts } = await supabase
        .from('accounts')
        .select('balance')
        .eq('user_id', user!.id);
      
      // İşlem sayısı
      const { data: transactions } = await supabase
        .from('transactions')
        .select('id')
        .eq('user_id', user!.id);
      
      // Hatırlatma sayısı
      const { data: reminders } = await supabase
        .from('reminders')
        .select('id')
        .eq('user_id', user!.id);

      const totalBalance = accounts?.reduce((sum, account) => sum + account.balance, 0) || 0;

      setUserStats({
        accountsCount: accounts?.length || 0,
        transactionsCount: transactions?.length || 0,
        remindersCount: reminders?.length || 0,
        totalBalance,
      });
    } catch (error) {
      console.error('Error loading user stats:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, supabase]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login");
      return;
    }

    if (user) {
      loadUserStats();
    }
  }, [user, loading, router, loadUserStats]);

  const handleLogout = async () => {
    const confirmed = window.confirm('Çıkış yapmak istediğinizden emin misiniz?');
    if (!confirmed) return;

    try {
      await supabase.auth.signOut();
      router.push('/auth/login');
    } catch (error) {
      console.error('Logout error:', error);
      alert('Çıkış yapılırken bir hata oluştu');
    }
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    
    try {
      await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      alert('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.');
    } catch (error) {
      console.error('Password reset error:', error);
      alert('Şifre sıfırlama bağlantısı gönderilirken bir hata oluştu');
    }
  };

  if (loading || isLoading) {
    return (
      <MainLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            ))}
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Ayarlar
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Hesap bilgilerinizi yönetin ve uygulamayı kişiselleştirin
          </p>
        </div>

        {/* User Overview Stats */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl p-6 border border-blue-200 dark:border-blue-800">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">📊</span>
            Hesap Özeti
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {userStats.accountsCount}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Hesap</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {userStats.transactionsCount}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">İşlem</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {userStats.remindersCount}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Hatırlatma</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                ₺{userStats.totalBalance.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Toplam Bakiye</div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Profil Bilgileri */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xl">👤</span>
              </div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Profil Bilgileri</h2>
            </div>
            <div className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                  E-posta Adresi
                </label>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <span>📧</span>
                  {user?.email}
                </p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                  Hesap Oluşturma Tarihi
                </label>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <span>📅</span>
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString('tr-TR') : '-'}
                </p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                  Kullanıcı ID
                </label>
                <p className="text-xs font-mono text-gray-600 dark:text-gray-400 break-all">
                  {user?.id}
                </p>
              </div>
            </div>
          </div>

          {/* Hesap Yönetimi */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xl">🏦</span>
              </div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Hesap Yönetimi</h2>
            </div>
            <div className="space-y-3">
              <Link 
                href="/accounts" 
                className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200 group"
              >
                <span className="text-xl">💳</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    Hesaplarımı Yönet
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {userStats.accountsCount} hesap
                  </div>
                </div>
                <span className="text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400">→</span>
              </Link>
              <Link 
                href="/transactions" 
                className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200 group"
              >
                <span className="text-xl">💰</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    İşlemlerimi Görüntüle
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {userStats.transactionsCount} işlem
                  </div>
                </div>
                <span className="text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400">→</span>
              </Link>
              <Link 
                href="/reminders" 
                className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200 group"
              >
                <span className="text-xl">⏰</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    Hatırlatmalarımı Yönet
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {userStats.remindersCount} hatırlatma
                  </div>
                </div>
                <span className="text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400">→</span>
              </Link>
            </div>
          </div>

          {/* Güvenlik */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xl">🔒</span>
              </div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Güvenlik</h2>
            </div>
            <div className="space-y-3">
              <button 
                onClick={handlePasswordReset}
                className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200 group w-full text-left"
              >
                <span className="text-xl">🔑</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400">
                    Şifre Değiştir
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    E-posta ile sıfırlama bağlantısı
                  </div>
                </div>
                <span className="text-gray-400 group-hover:text-orange-600 dark:group-hover:text-orange-400">→</span>
              </button>
              <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 opacity-60">
                <span className="text-xl">🛡️</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-600 dark:text-gray-400">
                    İki Faktörlü Doğrulama
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Yakında kullanılabilir
                  </div>
                </div>
                <span className="text-gray-400">🚧</span>
              </div>
            </div>
          </div>

          {/* Uygulama Tercihleri */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xl">⚙️</span>
              </div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Uygulama Tercihleri</h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 opacity-60">
                <span className="text-xl">🌙</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-600 dark:text-gray-400">
                    Tema Ayarları
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Otomatik sistem teması
                  </div>
                </div>
                <span className="text-gray-400">🚧</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 opacity-60">
                <span className="text-xl">🔔</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-600 dark:text-gray-400">
                    Bildirim Ayarları
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    E-posta ve push bildirimleri
                  </div>
                </div>
                <span className="text-gray-400">🚧</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 opacity-60">
                <span className="text-xl">🌍</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-600 dark:text-gray-400">
                    Dil ve Bölge
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Türkçe (Türkiye)
                  </div>
                </div>
                <span className="text-gray-400">🚧</span>
              </div>
            </div>
          </div>

          {/* Veri Yönetimi */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xl">💾</span>
              </div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Veri Yönetimi</h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 opacity-60">
                <span className="text-xl">📤</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-600 dark:text-gray-400">
                    Verileri Dışa Aktar
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    CSV, JSON formatında
                  </div>
                </div>
                <span className="text-gray-400">🚧</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 opacity-60">
                <span className="text-xl">📥</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-600 dark:text-gray-400">
                    Verileri İçe Aktar
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Banka hesap özetleri
                  </div>
                </div>
                <span className="text-gray-400">🚧</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 opacity-60">
                <span className="text-xl">🗑️</span>
                <div className="flex-1">
                  <div className="font-medium text-red-600 dark:text-red-400">
                    Hesabı Sil
                  </div>
                  <div className="text-xs text-red-500 dark:text-red-400">
                    Kalıcı olarak sil
                  </div>
                </div>
                <span className="text-red-400">🚧</span>
              </div>
            </div>
          </div>

          {/* Oturum Yönetimi */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-pink-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xl">🚪</span>
              </div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Oturum Yönetimi</h2>
            </div>
            <div className="space-y-3">
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                <div className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200 text-sm">
                  <span>⚠️</span>
                  <span className="font-medium">Güvenlik Uyarısı</span>
                </div>
                <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                  Çıkış yaptığınızda tüm oturum bilgileriniz silinecektir.
                </p>
              </div>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30 transition-all duration-200 group w-full text-left"
              >
                <span className="text-xl">🔓</span>
                <div className="flex-1">
                  <div className="font-medium text-red-700 dark:text-red-300 group-hover:text-red-800 dark:group-hover:text-red-200">
                    Çıkış Yap
                  </div>
                  <div className="text-xs text-red-600 dark:text-red-400">
                    Güvenli çıkış
                  </div>
                </div>
                <span className="text-red-500 group-hover:text-red-600 dark:group-hover:text-red-400">→</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700 text-center">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center justify-center gap-2">
            <span className="text-xl">ℹ️</span>
            Uygulama Bilgileri
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 dark:text-gray-400">
            <div>
              <strong>Sürüm:</strong> 1.0.0
            </div>
            <div>
              <strong>Son Güncelleme:</strong> {new Date().toLocaleDateString('tr-TR')}
            </div>
            <div>
              <strong>Geliştirici:</strong> Codifya Finance
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}