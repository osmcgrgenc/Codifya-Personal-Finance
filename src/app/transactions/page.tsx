import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { Transaction } from "@/types/transaction";
import Link from "next/link";

export default async function TransactionsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/auth/login");
  }

  const supabase = await getSupabaseServerClient();
  const { data: transactions } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", session.user.id)
    .order("date", { ascending: false });

  const typeLabels = {
    income: "Gelir",
    expense: "Gider",
    transfer: "Transfer",
    salary: "Maaş",
  } as const;

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">İşlemler</h1>
          <Link href="/transactions/new" className="btn btn-primary">
            İşlem Ekle
          </Link>
        </div>
        {transactions && transactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
              <thead>
                <tr>
                  <th className="px-4 py-2 text-left">Tarih</th>
                  <th className="px-4 py-2 text-left">Tür</th>
                  <th className="px-4 py-2 text-left">Tutar</th>
                  <th className="px-4 py-2 text-left">Açıklama</th>
                  <th className="px-4 py-2 text-left">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx: Transaction) => (
                  <tr key={tx.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-2">{tx.date.split("T")[0]}</td>
                    <td className="px-4 py-2">{typeLabels[tx.type]}</td>
                    <td className="px-4 py-2 font-semibold">₺{tx.amount.toLocaleString()}</td>
                    <td className="px-4 py-2">{tx.description || "-"}</td>
                    <td className="px-4 py-2">
                      <Link href={`/transactions/${tx.id}`} className="btn btn-sm btn-outline">
                        Düzenle
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">Henüz işlem eklenmemiş.</p>
            <Link href="/transactions/new" className="btn btn-primary">
              İlk İşlemini Ekle
            </Link>
          </div>
        )}
      </div>
    </MainLayout>
  );
}