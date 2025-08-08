import Link from "next/link";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const session = await getSession();
  
  // If user is logged in, redirect to dashboard
  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Navigation */}
      <nav className="container mx-auto px-4 py-6">
        <div className="flex justify-between items-center">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            Codifya Finans
          </div>
          <div className="flex gap-4">
            <Link href="/auth/login" className="btn btn-outline">
              Giriş Yap
            </Link>
            <Link href="/auth/register" className="btn btn-primary">
              Kayıt Ol
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
          Hayatını Finansal Olarak
          <span className="text-blue-600 dark:text-blue-400"> Organize Et</span>
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
          Tüm hesaplarını, işlemlerini ve hatırlatmalarını tek bir yerden yönet. 
          Finansal hedeflerine ulaşmak için ihtiyacın olan her şey burada.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/auth/register" className="btn btn-primary btn-lg">
            Hemen Başla
          </Link>
          <Link href="/auth/login" className="btn btn-outline btn-lg">
            Zaten Hesabım Var
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
          Neden Codifya Finans?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <div className="text-3xl mb-4">💰</div>
            <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">
              Tüm Hesaplarını Tek Ekranda Yönet
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Cüzdan, banka, kredi kartı ve multinet hesaplarını tek yerden takip et.
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <div className="text-3xl mb-4">⏰</div>
            <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">
              Hatırlatmaları Kaçırma
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Abonelik, fatura ve maaş ödemelerini zamanında yap.
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <div className="text-3xl mb-4">📊</div>
            <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">
              Kolay Gelir/Gider Takibi
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Gelir ve giderlerini kategorize et, finansal durumunu analiz et.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-8 shadow-lg">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Finansal Özgürlüğüne Giden Yol
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
            Hemen ücretsiz hesap oluştur ve finansal hedeflerine ulaşmaya başla.
          </p>
          <Link href="/auth/register" className="btn btn-primary btn-lg">
            Ücretsiz Başla
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 text-center text-gray-600 dark:text-gray-400">
        <p>© 2024 Codifya Finans. Tüm hakları saklıdır.</p>
        <p className="text-sm mt-2">
          🔒 Verileriniz güvende, 2FA yakında!
        </p>
      </footer>
    </div>
  );
}
