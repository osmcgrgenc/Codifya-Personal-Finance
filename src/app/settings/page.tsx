import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import Link from "next/link";

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/auth/login");
  }

  const supabase = await getSupabaseServerClient();
  const { data: user } = await supabase.auth.getUser();

  return (
    <MainLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Ayarlar</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Profil Bilgileri */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Profil Bilgileri</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  E-posta
                </label>
                <p className="text-sm text-gray-900 dark:text-gray-100">
                  {user.user?.email}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Hesap Oluşturma Tarihi
                </label>
                <p className="text-sm text-gray-900 dark:text-gray-100">
                  {user.user?.created_at ? new Date(user.user.created_at).toLocaleDateString('tr-TR') : '-'}
                </p>
              </div>
            </div>
          </div>

          {/* Hesap Yönetimi */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Hesap Yönetimi</h2>
            <div className="space-y-3">
              <Link href="/accounts" className="btn btn-outline w-full">
                Hesaplarımı Yönet
              </Link>
              <Link href="/transactions" className="btn btn-outline w-full">
                İşlemlerimi Görüntüle
              </Link>
              <Link href="/reminders" className="btn btn-outline w-full">
                Hatırlatmalarımı Yönet
              </Link>
            </div>
          </div>

          {/* Güvenlik */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Güvenlik</h2>
            <div className="space-y-3">
              <button className="btn btn-outline w-full">
                Şifre Değiştir
              </button>
              <button className="btn btn-outline w-full">
                İki Faktörlü Doğrulama
              </button>
            </div>
          </div>

          {/* Çıkış */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Oturum</h2>
            <div className="space-y-3">
              <form action="/auth/logout" method="post">
                <button type="submit" className="btn btn-error w-full">
                  Çıkış Yap
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}