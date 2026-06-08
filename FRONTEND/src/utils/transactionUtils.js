import { formatCurrency } from './formatCurrency';

export const getTransactionType = (transaction) => {
  return transaction?.category?.type?.toLowerCase() || 'expense';
};

export const getSignedAmount = (transaction) => {
  if (!transaction) return '';
  const type = getTransactionType(transaction);
  const currencyCode = transaction.wallet?.currency_code || 'IDR';
  const formatted = formatCurrency(transaction.amount, currencyCode);
  
  if (type === 'income') {
    return `+ ${formatted}`;
  }
  return `- ${formatted}`;
};
