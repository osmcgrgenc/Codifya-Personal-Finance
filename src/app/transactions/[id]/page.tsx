import { getSession } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { TransactionForm } from "@/components/forms/TransactionForm";
import Link from "next/link";

interface TransactionEditPageProps {
  params: Promise<{ id: string }>;
}

export default async function TransactionEditPage({ params }: TransactionEditPageProps) {
  const { id } = await params;
  const session = await getSession();
  if (!session) {
    redirect("/auth/login");
  }

  const supabase = await getSupabaseServerClient();
  const { data: transaction } = await supabase
    .from("transactions")
    .select("*")
    .eq("id", id)
    .eq("user_id", session.user.id)
    .single();

  if (!transaction) {
    notFound();
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/transactions" className="btn btn-ghost">
            ← Geri
          </Link>
          <h1 className="text-2xl font-bold">İşlem Düzenle</h1>
        </div>
        
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
          <TransactionForm transaction={transaction} />
        </div>
      </div>
    </MainLayout>
  );
}