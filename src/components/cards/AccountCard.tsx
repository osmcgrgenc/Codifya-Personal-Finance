'use client';

import { Account, AccountCardProps } from '@/types/account';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
// Simple SVG icons to replace lucide-react dependency
const EditIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
);

const TrashIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const CreditCardIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
  </svg>
);

const WalletIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

const BuildingIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
  </svg>
);

const BanknoteIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

/**
 * AccountCard Component
 * Follows Single Responsibility Principle - only displays account information
 * Follows Open/Closed Principle - extensible through props
 */
export function AccountCard({ 
  account, 
  onClick, 
  showActions = false, 
  onEdit, 
  onDelete 
}: AccountCardProps) {
  const getAccountIcon = (type: Account['type']) => {
    switch (type) {
      case 'credit_card':
        return <CreditCardIcon />;
      case 'bank':
        return <BuildingIcon />;
      case 'wallet':
        return <WalletIcon />;
      case 'multinet':
        return <BanknoteIcon />;
      default:
        return <WalletIcon />;
    }
  };

  const getAccountTypeLabel = (type: Account['type']) => {
    switch (type) {
      case 'credit_card':
        return 'Kredi Kartı';
      case 'bank':
        return 'Banka Hesabı';
      case 'wallet':
        return 'Cüzdan';
      case 'multinet':
        return 'Multinet';
      default:
        return type;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: account.currency || 'TRY'
    }).format(amount);
  };

  const isDebt = account.type === 'credit_card' && account.balance < 0;

  return (
    <Card 
      className={`p-4 transition-all duration-200 hover:shadow-md ${
        onClick ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800' : ''
      }`}
      onClick={() => onClick?.(account)}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${
            isDebt ? 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300' : 
            'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300'
          }`}>
            {getAccountIcon(account.type)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">
              {account.name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {getAccountTypeLabel(account.type)}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className={`text-lg font-bold ${
            isDebt ? 'text-red-600 dark:text-red-400' : 
            account.balance > 0 ? 'text-green-600 dark:text-green-400' : 
            'text-gray-600 dark:text-gray-400'
          }`}>
            {formatCurrency(Math.abs(account.balance))}
          </p>
          {isDebt && (
            <p className="text-xs text-red-500 dark:text-red-400">Borç</p>
          )}
        </div>
      </div>

      {account.description && (
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          {account.description}
        </p>
      )}

      {showActions && (
        <div className="flex justify-end space-x-2 mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          {onEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(account);
              }}
            >
              <EditIcon />
              <span className="ml-1">Düzenle</span>
            </Button>
          )}
          {onDelete && (
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(account);
              }}
              className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900"
            >
              <TrashIcon />
              <span className="ml-1">Sil</span>
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}