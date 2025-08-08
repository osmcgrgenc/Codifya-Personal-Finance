'use client';

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { ReminderForm } from "@/components/forms/ReminderForm";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";

export default function NewReminderPage() {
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
          <div className="flex items-center gap-4">
            <div className="h-10 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
            <div className="h-8 w-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
          <div className="h-96 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
        </div>
      </MainLayout>
    );
  }

  if (!user) {
    return null;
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
              Yeni Hatırlatma Ekle
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Ödeme veya gelir hatırlatmanızı oluşturun
            </p>
          </div>
        </div>

        {/* Quick Tips */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-700">
          <div className="flex items-start gap-4">
            <div className="text-3xl">💡</div>
            <div>
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                Hatırlatma İpuçları
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800 dark:text-blue-200">
                <div className="flex items-center gap-2">
                   <span>🔄</span>
                   <span>Tekrarlayan ödemeler için &ldquo;Tekrarlayan&rdquo; seçeneğini işaretleyin</span>
                 </div>
                 <div className="flex items-center gap-2">
                   <span>📅</span>
                   <span>Vade tarihini doğru ayarlayarak zamanında hatırlatma alın</span>
                 </div>
                 <div className="flex items-center gap-2">
                   <span>💰</span>
                   <span>Maaş hatırlatmaları için &ldquo;Maaş&rdquo; türünü seçin</span>
                 </div>
                 <div className="flex items-center gap-2">
                   <span>📄</span>
                   <span>Fatura ödemeleri için &ldquo;Fatura&rdquo; türünü kullanın</span>
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 px-6 py-4 border-b border-gray-200 dark:border-gray-600">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <span className="text-xl">📋</span>
              Hatırlatma Bilgileri
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Aşağıdaki formu doldurarak yeni hatırlatmanızı oluşturun
            </p>
          </div>
          
          <div className="p-6">
            <ReminderForm />
          </div>
        </div>

        {/* Help Section */}
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="text-xl">❓</span>
            Sıkça Sorulan Sorular
          </h3>
          <div className="space-y-4">
            <details className="group">
              <summary className="cursor-pointer text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Tekrarlayan hatırlatmalar nasıl çalışır?
              </summary>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 pl-4 border-l-2 border-blue-200 dark:border-blue-700">
                Tekrarlayan hatırlatmalar, belirlediğiniz vade tarihinden itibaren otomatik olarak yenilenir. 
                Örneğin aylık bir abonelik için her ay aynı tarihte hatırlatma alırsınız.
              </p>
            </details>
            
            <details className="group">
              <summary className="cursor-pointer text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Hangi hatırlatma türünü seçmeliyim?
              </summary>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 pl-4 border-l-2 border-blue-200 dark:border-blue-700">
                <strong>Abonelik:</strong> Netflix, Spotify gibi aylık/yıllık abonelikler<br/>
                <strong>Fatura:</strong> Elektrik, su, internet faturaları<br/>
                <strong>Maaş:</strong> Maaş ödemeleri ve düzenli gelirler
              </p>
            </details>
            
            <details className="group">
              <summary className="cursor-pointer text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Hatırlatmayı nasıl düzenleyebilirim?
              </summary>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 pl-4 border-l-2 border-blue-200 dark:border-blue-700">
                Hatırlatma oluşturduktan sonra, hatırlatmalar sayfasından &ldquo;Düzenle&rdquo; butonuna tıklayarak 
                 tüm bilgileri güncelleyebilirsiniz.
              </p>
            </details>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}