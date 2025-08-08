import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { TransactionService } from "@/services/transactionService";
import { TransactionList } from "@/components/lists/TransactionList";
import Link from "next/link";

export default async function TransactionsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/auth/login");
  }

  try {
    const transactions = await TransactionService.getUserTransactions(session.user.id);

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
            <TransactionList
              transactions={transactions}
              showActions={true}
              emptyMessage="Henüz işlem eklenmemiş."
            />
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
  } catch (error) {
    console.error('Transactions page error:', error);
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Bir hata oluştu
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              İşlemler yüklenirken bir sorun yaşandı. Lütfen sayfayı yenileyin.
            </p>
          </div>
        </div>
      </MainLayout>
    );
  }
}