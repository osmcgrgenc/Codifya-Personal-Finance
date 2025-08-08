import { getSession } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { AccountForm } from "@/components/forms/AccountForm";
import Link from "next/link";

interface AccountEditPageProps {
  params: Promise<{ id: string }>;
}

export default async function AccountEditPage({ params }: AccountEditPageProps) {
  const { id } = await params;
  const session = await getSession();
  if (!session) {
    redirect("/auth/login");
  }

  const supabase = await getSupabaseServerClient();
  const { data: account } = await supabase
    .from("accounts")
    .select("*")
    .eq("id", id)
    .eq("user_id", session.user.id)
    .single();

  if (!account) {
    notFound();
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/accounts" className="btn btn-ghost">
            ← Geri
          </Link>
          <h1 className="text-2xl font-bold">Hesap Düzenle</h1>
        </div>
        
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
          <AccountForm account={account} />
        </div>
      </div>
    </MainLayout>
  );
}