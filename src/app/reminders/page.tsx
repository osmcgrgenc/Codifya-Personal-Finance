import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { Reminder } from "@/types/reminder";
import Link from "next/link";

export default async function RemindersPage() {
  const session = await getSession();
  if (!session) {
    redirect("/auth/login");
  }

  const supabase = await getSupabaseServerClient();
  const { data: reminders } = await supabase
    .from("reminders")
    .select("*")
    .eq("user_id", session.user.id)
    .order("due_date", { ascending: true });

  const typeLabels = {
    subscription: "Abonelik",
    salary: "Maaş",
    bill: "Fatura",
  } as const;

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Hatırlatmalar</h1>
          <Link href="/reminders/new" className="btn btn-primary">
            Hatırlatma Ekle
          </Link>
        </div>
        
        {reminders && reminders.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reminders.map((reminder: Reminder) => (
              <div
                key={reminder.id}
                className="bg-white dark:bg-gray-900 rounded-lg shadow p-6"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold">{reminder.title}</h3>
                  <span className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                    {typeLabels[reminder.type]}
                  </span>
                </div>
                <div className="text-lg font-bold mb-2">
                  ₺{reminder.amount.toLocaleString()}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Vade: {reminder.due_date.split("T")[0]}
                </div>
                {reminder.recurring && (
                  <div className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                    Tekrarlayan
                  </div>
                )}
                <div className="mt-4 flex gap-2">
                  <Link
                    href={`/reminders/${reminder.id}`}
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
            <p className="text-gray-500 mb-4">Henüz hatırlatma eklenmemiş.</p>
            <Link href="/reminders/new" className="btn btn-primary">
              İlk Hatırlatmanı Ekle
            </Link>
          </div>
        )}
      </div>
    </MainLayout>
  );
} 