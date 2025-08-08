import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/auth/login");
  }

  const supabase = await getSupabaseServerClient();

  // Fetch data from Supabase
  const { data: accounts } = await supabase
    .from("accounts")
    .select("*")
    .eq("user_id", session.user.id);

  const { data: recentTransactions } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", session.user.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const { data: upcomingReminders } = await supabase
    .from("reminders")
    .select("*")
    .eq("user_id", session.user.id)
    .gte("due_date", new Date().toISOString().split("T")[0])
    .order("due_date", { ascending: true })
    .limit(5);

  // Get current month's start and end dates
  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
  const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split("T")[0];

  // Fetch current month's transactions for calculations
  const { data: monthlyTransactions } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", session.user.id)
    .gte("date", currentMonthStart)
    .lte("date", currentMonthEnd);

  // Calculate summary data
  const totalBalance = accounts?.reduce((sum, account) => sum + account.balance, 0) || 0;
  const totalDebt = accounts?.filter(acc => acc.type === 'credit_card').reduce((sum, account) => sum + account.balance, 0) || 0;
  
  // Calculate dynamic monthly data from real transactions
  const thisMonthExpenses = monthlyTransactions?.filter(tx => 
    tx.type === 'expense' || tx.type === 'transfer'
  ).reduce((sum, tx) => sum + tx.amount, 0) || 0;
  
  const thisMonthIncome = monthlyTransactions?.filter(tx => 
    tx.type === 'income' || tx.type === 'salary'
  ).reduce((sum, tx) => sum + tx.amount, 0) || 0;

  const typeLabels = {
    income: "Gelir",
    expense: "Gider",
    transfer: "Transfer",
    salary: "Maaş",
  } as const;

  const reminderTypeLabels = {
    subscription: "Abonelik",
    salary: "Maaş",
    bill: "Fatura",
  } as const;

  const currentMonth = new Date().toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
  const userName = session.user.email?.split('@')[0] || 'Kullanıcı';

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Merhaba, {userName}!
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {currentMonth}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/transactions/new" className="btn btn-primary btn-sm">
              + İşlem Ekle
            </Link>
            <Link href="/accounts/new" className="btn btn-outline btn-sm">
              + Hesap Ekle
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Toplam Bakiye</p>
                <p className="text-2xl font-bold text-green-600">₺{totalBalance.toLocaleString()}</p>
              </div>
              <div className="text-2xl">💰</div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Toplam Borç</p>
                <p className="text-2xl font-bold text-red-600">₺{totalDebt.toLocaleString()}</p>
              </div>
              <div className="text-2xl">💳</div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Bu Ay Gider</p>
                <p className="text-2xl font-bold text-orange-600">₺{thisMonthExpenses.toLocaleString()}</p>
              </div>
              <div className="text-2xl">📉</div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Bu Ay Gelir</p>
                <p className="text-2xl font-bold text-green-600">₺{thisMonthIncome.toLocaleString()}</p>
              </div>
              <div className="text-2xl">📈</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link href="/transactions/new?type=income" className="btn btn-outline w-full">
            + Gelir Ekle
          </Link>
          <Link href="/transactions/new?type=expense" className="btn btn-outline w-full">
            + Gider Ekle
          </Link>
          <Link href="/transactions/new?type=transfer" className="btn btn-outline w-full">
            Transfer
          </Link>
          <Link href="/accounts/new" className="btn btn-outline w-full">
            + Hesap Ekle
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Transactions */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Son İşlemler</h2>
                <Link href="/transactions" className="text-sm text-blue-600 hover:underline">
                  Tümünü Gör
                </Link>
              </div>
            </div>
            <div className="p-6">
              {recentTransactions && recentTransactions.length > 0 ? (
                <div className="space-y-4">
                  {recentTransactions.map((tx) => (
                    <div key={tx.id} className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700 last:border-b-0">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {tx.description || typeLabels[tx.type as keyof typeof typeLabels]}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {tx.date.split("T")[0]}
                        </div>
                      </div>
                      <div className={`font-semibold ${tx.type === 'income' || tx.type === 'salary' ? 'text-green-600' : 'text-red-600'}`}>
                        {tx.type === 'income' || tx.type === 'salary' ? '+' : '-'}₺{tx.amount.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  Henüz işlem yok
                </div>
              )}
            </div>
          </div>

          {/* Reminders */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Yaklaşan Hatırlatmalar</h2>
                <Link href="/reminders" className="text-sm text-blue-600 hover:underline">
                  Tümünü Gör
                </Link>
              </div>
            </div>
            <div className="p-6">
              {upcomingReminders && upcomingReminders.length > 0 ? (
                <div className="space-y-4">
                  {upcomingReminders.map((reminder) => (
                    <div key={reminder.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{reminder.title}</h3>
                        <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                          {reminderTypeLabels[reminder.type as keyof typeof reminderTypeLabels]}
                        </span>
                      </div>
                      <div className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                        ₺{reminder.amount.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Vade: {reminder.due_date.split("T")[0]}
                      </div>
                      {reminder.recurring && (
                        <div className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded mt-2 inline-block">
                          Tekrarlayan
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  Yaklaşan hatırlatma yok
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Optional: Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Aylık Gider Grafiği</h3>
            <div className="h-64 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center">
              <p className="text-gray-500">Grafik yakında eklenecek</p>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Kategori Dağılımı</h3>
            <div className="h-64 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center">
              <p className="text-gray-500">Pasta grafik yakında eklenecek</p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}