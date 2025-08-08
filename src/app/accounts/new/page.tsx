'use client';

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { AccountForm } from "@/components/forms/AccountForm";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";

export default function NewAccountPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <MainLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="max-w-2xl space-y-4">
            <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            <div className="h-96 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!user) {
    return null;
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
              Yeni Hesap Ekle
            </h1>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Finansal durumunuzu takip etmek için yeni bir hesap ekleyin. 
              Banka hesapları, kredi kartları, cüzdanlar ve daha fazlası.
            </p>
          </div>
        </div>

        {/* Quick Tips */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="text-xl">💡</span>
            Hesap Ekleme İpuçları
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700 dark:text-gray-300">
            <div className="flex items-start gap-2">
              <span className="text-green-500">✓</span>
              <span>Hesap adını açıklayıcı seçin (örn: &ldquo;Garanti Vadesiz&rdquo;)</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-green-500">✓</span>
              <span>Başlangıç bakiyesini doğru girin</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-green-500">✓</span>
              <span>Hesap türünü dikkatli seçin</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-green-500">✓</span>
              <span>Açıklama alanını kullanarak detay ekleyin</span>
            </div>
          </div>
        </div>

        {/* Account Types Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-3xl mb-2">🏦</div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Banka Hesabı</h4>
            <p className="text-xs text-gray-600 dark:text-gray-400">Vadesiz, vadeli hesaplar</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-3xl mb-2">💳</div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Kredi Kartı</h4>
            <p className="text-xs text-gray-600 dark:text-gray-400">Kredi kartı hesapları</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-3xl mb-2">👛</div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Cüzdan</h4>
            <p className="text-xs text-gray-600 dark:text-gray-400">Nakit para takibi</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700 text-center">
            <div className="text-3xl mb-2">🍽️</div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Multinet</h4>
            <p className="text-xs text-gray-600 dark:text-gray-400">Yemek kartları</p>
          </div>
        </div>

        {/* Form Container */}
        <div className="max-w-2xl mx-auto">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <span className="text-2xl">📝</span>
                Hesap Bilgileri
              </h2>
              <p className="text-blue-100 mt-1">
                Aşağıdaki formu doldurarak yeni hesabınızı ekleyin
              </p>
            </div>
            <div className="p-6">
              <AccountForm />
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <span className="text-xl">❓</span>
              Sık Sorulan Sorular
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Hangi hesap türünü seçmeliyim?
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Banka hesaplarınız için &ldquo;Banka Hesabı&rdquo;, kredi kartlarınız için &ldquo;Kredi Kartı&rdquo;, 
                  nakit paranız için &ldquo;Cüzdan&rdquo; ve yemek kartlarınız için &ldquo;Multinet&rdquo; seçin.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Başlangıç bakiyesi nasıl belirlenir?
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Hesabınızın şu anki gerçek bakiyesini girin. Kredi kartları için 
                  borç varsa negatif (-) değer kullanın.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Para birimi değiştirilebilir mi?
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Evet, hesap oluşturduktan sonra para birimini değiştirebilirsiniz. 
                  Varsayılan olarak TL seçilidir.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Hesap silinebilir mi?
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Evet, hesaplarınızı istediğiniz zaman silebilirsiniz. Ancak 
                  hesaba bağlı işlemler de silinecektir.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}