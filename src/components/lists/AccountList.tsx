'use client';

import { AccountCard } from '@/components/cards/AccountCard';
import { AccountListProps } from '@/types/account';

/**
 * AccountList Component - Displays a list of accounts
 * Follows Single Responsibility Principle - only handles account list display
 * Follows Open/Closed Principle - extensible via props
 */
export function AccountList({ accounts, showActions = false, className = '' }: AccountListProps) {
  if (!accounts || accounts.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">Hesap bulunamadı.</p>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${className}`}>
      {accounts.map((account) => (
        <AccountCard
          key={account.id}
          account={account}
          showActions={showActions}
        />
      ))}
    </div>
  );
}