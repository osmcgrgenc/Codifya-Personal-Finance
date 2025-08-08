import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { AccountService } from "@/services/accountService";
import { AccountList } from "@/components/lists/AccountList";
import Link from "next/link";

export default async function AccountsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/auth/login");
  }

  try {
    console.log(session.user.id);
    const accounts = await AccountService.getUserAccounts(session.user.id);
    console.log({accounts})
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Hesaplarım</h1>
            <Link href="/accounts/new" className="btn btn-primary">
              Hesap Ekle
            </Link>
          </div>
          
          {accounts && accounts.length > 0 ? (
            <AccountList
              accounts={accounts}
              showActions={true}
            />
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">Henüz hesap eklenmemiş.</p>
              <Link href="/accounts/new" className="btn btn-primary">
                İlk Hesabını Ekle
              </Link>
            </div>
          )}
        </div>
      </MainLayout>
    );
  } catch (error) {
    console.error('Accounts page error:', error);
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Bir hata oluştu
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Hesaplar yüklenirken bir sorun yaşandı. Lütfen sayfayı yenileyin.
            </p>
          </div>
        </div>
      </MainLayout>
    );
  }
}