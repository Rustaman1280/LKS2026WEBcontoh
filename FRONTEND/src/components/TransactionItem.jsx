import React from 'react';
import { getSignedAmount, getTransactionType } from '../utils/transactionUtils';

const TransactionItem = ({ transaction, onDelete }) => {
  const type = getTransactionType(transaction);
  const signedAmount = getSignedAmount(transaction);
  const category = transaction.category || {};
  const wallet = transaction.wallet || {};

  const handleDoubleClick = () => {
    if (onDelete) {
      onDelete(transaction);
    }
  };

  return (
    <div
      className="transaction-item"
      onDoubleClick={handleDoubleClick}
      title="Double click to delete transaction"
      style={{ cursor: 'pointer' }}
    >
      <div className="transaction-item-left">
        <div className="category-icon-wrapper" style={{ borderLeft: `4px solid ${category.color || '#cbd5e1'}`, borderRadius: '50%', paddingLeft: '4px' }}>
          {category.icon || '💰'}
        </div>
        <div className="transaction-details" style={{ marginLeft: '8px' }}>
          <span className="transaction-cat-name">{category.name || 'Transaction'}</span>
          <span className="transaction-wallet-name">Wallet: {wallet.name || 'Unknown'}</span>
          {transaction.note && (
            <span className="transaction-note" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              {transaction.note}
            </span>
          )}
        </div>
      </div>
      <div className="transaction-item-right">
        <span className={`transaction-amount ${type}`}>
          {signedAmount}
        </span>
      </div>
    </div>
  );
};

export default TransactionItem;
