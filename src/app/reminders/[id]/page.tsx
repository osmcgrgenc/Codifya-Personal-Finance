import { getSession } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { ReminderForm } from "@/components/forms/ReminderForm";
import Link from "next/link";

interface ReminderEditPageProps {
  params: Promise<{ id: string }>;
}

export default async function ReminderEditPage({ params }: ReminderEditPageProps) {
  const { id } = await params;
  const session = await getSession();
  if (!session) {
    redirect("/auth/login");
  }

  const supabase = await getSupabaseServerClient();
  const { data: reminder } = await supabase
    .from("reminders")
    .select("*")
    .eq("id", id)
    .eq("user_id", session.user.id)
    .single();

  if (!reminder) {
    notFound();
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/reminders" className="btn btn-ghost">
            ← Geri
          </Link>
          <h1 className="text-2xl font-bold">Hatırlatma Düzenle</h1>
        </div>
        
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
          <ReminderForm reminder={reminder} />
        </div>
      </div>
    </MainLayout>
  );
}