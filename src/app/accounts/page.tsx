import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { Account } from "@/types/account";
import Link from "next/link";

export default async function AccountsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/auth/login");
  }

  const supabase = await getSupabaseServerClient();
  const { data: accounts } = await supabase
    .from("accounts")
    .select("*")
    .eq("user_id", session.user.id)
    .order("created_at", { ascending: false });

  const accountTypeLabels = {
    wallet: "Cüzdan",
    bank: "Banka",
    credit_card: "Kredi Kartı",
    multinet: "Multinet",
  } as const;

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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.map((account: Account) => (
              <div
                key={account.id}
                className="bg-white dark:bg-gray-900 rounded-lg shadow p-6"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold">{account.name}</h3>
                  <span className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                    {accountTypeLabels[account.type]}
                  </span>
                </div>
                <div className="text-2xl font-bold">
                  ₺{account.balance.toLocaleString()}
                </div>
                <div className="mt-4 flex gap-2">
                  <Link
                    href={`/accounts/${account.id}`}
                    className="btn btn-sm btn-outline"
                  >
                    Düzenle
                  </Link>
                </div>
              </div>
            ))}
          </div>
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
} 