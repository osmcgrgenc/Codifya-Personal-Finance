'use client';

import { TransactionCard } from '@/components/cards/TransactionCard';
import { TransactionListProps } from '@/types/transaction';

/**
 * TransactionList Component - Displays a list of transactions
 * Follows Single Responsibility Principle - only handles transaction list display
 * Follows Open/Closed Principle - extensible via props
 */
export function TransactionList({ 
  transactions, 
  showActions = false, 
  className = '',
  emptyMessage = 'İşlem bulunamadı.'
}: TransactionListProps) {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {transactions.map((transaction) => (
        <TransactionCard
          key={transaction.id}
          transaction={transaction}
          showActions={showActions}
        />
      ))}
    </div>
  );
}