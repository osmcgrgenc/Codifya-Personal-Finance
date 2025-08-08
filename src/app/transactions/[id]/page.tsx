'use client';

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { MainLayout } from "@/components/layout/MainLayout";
import { TransactionService } from "@/services/transactionService";
import { TransactionForm } from "@/components/forms/TransactionForm";
import { useAuth } from "@/hooks/useAuth";
import { Transaction } from "@/types/transaction";

// SVG Icons as components
const EditIcon = () => (
  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
);

const BackIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
  </svg>
);

const ErrorIcon = () => (
  <svg className="w-12 h-12 text-red-400 dark:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
  </svg>
);

export default function TransactionEditPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const transactionId = params?.id as string;

  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTransaction = useCallback(async () => {
    if (!user?.id || !transactionId) return;

    try {
      setIsLoading(true);
      setError(null);
      const data = await TransactionService.getTransactionById(transactionId, user.id);
      
      if (!data) {
        setError('İşlem bulunamadı');
        return;
      }
      
      setTransaction(data);
    } catch (error) {
      console.error('Error loading transaction:', error);
      setError('İşlem yüklenirken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [user, transactionId]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login");
      return;
    }

    if (user?.id && transactionId) {
      loadTransaction();
    }
  }, [user, loading, router, transactionId, loadTransaction]);

  if (loading || isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </MainLayout>
    );
  }

  if (!user) {
    return null;
  }

  if (error) {
    return (
      <MainLayout>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
          <div className="container mx-auto px-4 py-8 max-w-2xl">
            <div className="text-center py-16">
              <ErrorIcon />
              <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
                {error}
              </h2>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                İşlem bulunamadı veya erişim izniniz yok.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => router.back()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <BackIcon />
                  Geri Dön
                </button>
                <button
                  onClick={loadTransaction}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Tekrar Dene
                </button>
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!transaction) {
    return (
      <MainLayout>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
          <div className="container mx-auto px-4 py-8 max-w-2xl">
            <div className="text-center py-16">
              <ErrorIcon />
              <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
                İşlem Bulunamadı
              </h2>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Aradığınız işlem mevcut değil veya silinmiş olabilir.
              </p>
              <button
                onClick={() => router.push('/transactions')}
                className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                İşlemlere Dön
              </button>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-6">
              <button
                onClick={() => router.back()}
                className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                aria-label="Geri dön"
              >
                <BackIcon />
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg">
                  <EditIcon />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">İşlem Düzenle</h1>
                  <p className="text-gray-600 dark:text-gray-400">İşlem bilgilerini güncelleyin</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Container */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="p-8">
              <TransactionForm transaction={transaction} />
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}