import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { ReminderForm } from "@/components/forms/ReminderForm";
import Link from "next/link";

export default async function NewReminderPage() {
  const session = await getSession();
  if (!session) {
    redirect("/auth/login");
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/reminders" className="btn btn-ghost">
            ← Geri
          </Link>
          <h1 className="text-2xl font-bold">Yeni Hatırlatma Ekle</h1>
        </div>
        
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
          <ReminderForm />
        </div>
      </div>
    </MainLayout>
  );
} 