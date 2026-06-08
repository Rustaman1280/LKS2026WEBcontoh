import React, { useState, useEffect, useCallback } from 'react';
import { getWalletsApi, addWalletApi } from '../api/walletApi';
import { getCurrenciesApi } from '../api/currencyApi';
import { getCategoriesApi } from '../api/categoryApi';
import { getTransactionsApi, addTransactionApi, deleteTransactionApi } from '../api/transactionApi';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { formatDate } from '../utils/formatDate';

import WalletCard from '../components/WalletCard';
import TransactionItem from '../components/TransactionItem';
import Modal from '../components/Modal';
import AddWalletForm from '../components/AddWalletForm';
import AddTransactionForm from '../components/AddTransactionForm';
import TransferMoneyForm from '../components/TransferMoneyForm';
import ConfirmDialog from '../components/ConfirmDialog';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

const OverviewPage = () => {
  useDocumentTitle('Overview');

  const [wallets, setWallets] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Modals state
  const [activeModal, setActiveModal] = useState(null); // 'wallet', 'transaction', 'transfer'
  const [deleteTargetTx, setDeleteTargetTx] = useState(null);

  // Fetch all initial data
  const fetchData = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const [walletsData, currenciesData, categoriesData, transactionsData] = await Promise.all([
        getWalletsApi(),
        getCurrenciesApi(),
        getCategoriesApi(),
        getTransactionsApi({ per_page: 10 })
      ]);

      setWallets(walletsData.data.wallets || []);
      setCurrencies(currenciesData.data.currencies || []);
      setCategories(categoriesData.data.categories || []);
      
      // Standard Laravel paginator wraps array in 'data'
      setTransactions(transactionsData.data || []);
    } catch (err) {
      console.error(err);
      setApiError('Failed to load overview data. Please reload the page.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Flash helper for notifications
  const triggerSuccessFlash = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  // Alt actions
  const handleAddWallet = async (name, currencyCode, setFieldErrors) => {
    try {
      await addWalletApi(name, currencyCode);
      setActiveModal(null);
      triggerSuccessFlash('Wallet added successfully!');
      // Refresh wallets
      const walletsData = await getWalletsApi();
      setWallets(walletsData.data.wallets || []);
    } catch (err) {
      if (err.response && err.response.status === 422) {
        setFieldErrors(err.response.data.errors || {});
      } else {
        setApiError('Failed to add wallet.');
      }
    }
  };

  const handleAddTransaction = async (txData, setFieldErrors) => {
    try {
      await addTransactionApi(txData);
      setActiveModal(null);
      triggerSuccessFlash('Transaction added successfully!');
      // Refresh wallets and recent transactions
      const [walletsData, transactionsData] = await Promise.all([
        getWalletsApi(),
        getTransactionsApi({ per_page: 10 })
      ]);
      setWallets(walletsData.data.wallets || []);
      setTransactions(transactionsData.data || []);
    } catch (err) {
      if (err.response && err.response.status === 422) {
        setFieldErrors(err.response.data.errors || {});
      } else {
        setApiError('Failed to add transaction.');
      }
    }
  };

  const handleTransfer = async (transferData, setFieldErrors) => {
    try {
      // Find category IDs for transfer
      const outgoingCategory = categories.find(c => c.name === 'Outgoing Transfer' && c.type === 'EXPENSE');
      const incomingCategory = categories.find(c => c.name === 'Incoming Transfer' && c.type === 'INCOME');

      if (!outgoingCategory || !incomingCategory) {
        setApiError('Transfer categories (Outgoing/Incoming Transfer) not found on database.');
        setActiveModal(null);
        return;
      }

      const sourceWallet = wallets.find(w => w.id.toString() === transferData.source_wallet_id.toString());
      const targetWallet = wallets.find(w => w.id.toString() === transferData.target_wallet_id.toString());

      // 1. Post EXPENSE outgoing transaction
      await addTransactionApi({
        wallet_id: transferData.source_wallet_id,
        category_id: outgoingCategory.id,
        amount: transferData.amount,
        date: transferData.date,
        note: transferData.note || `Transfer to ${targetWallet?.name}`,
      });

      // 2. Post INCOME incoming transaction
      await addTransactionApi({
        wallet_id: transferData.target_wallet_id,
        category_id: incomingCategory.id,
        amount: transferData.amount,
        date: transferData.date,
        note: transferData.note || `Transfer from ${sourceWallet?.name}`,
      });

      setActiveModal(null);
      triggerSuccessFlash('Transfer executed successfully!');
      
      // Refresh
      const [walletsData, transactionsData] = await Promise.all([
        getWalletsApi(),
        getTransactionsApi({ per_page: 10 })
      ]);
      setWallets(walletsData.data.wallets || []);
      setTransactions(transactionsData.data || []);
    } catch (err) {
      if (err.response && err.response.status === 422) {
        setFieldErrors(err.response.data.errors || {});
      } else {
        setApiError('Transfer failed during execution.');
        setActiveModal(null);
      }
    }
  };

  const handleDeleteTransaction = async () => {
    if (!deleteTargetTx) return;
    try {
      await deleteTransactionApi(deleteTargetTx.id);
      setDeleteTargetTx(null);
      triggerSuccessFlash('Transaction deleted successfully!');
      
      // Refresh
      const [walletsData, transactionsData] = await Promise.all([
        getWalletsApi(),
        getTransactionsApi({ per_page: 10 })
      ]);
      setWallets(walletsData.data.wallets || []);
      setTransactions(transactionsData.data || []);
    } catch (err) {
      console.error(err);
      setDeleteTargetTx(null);
      if (err.response && err.response.status === 403) {
        setApiError('Forbidden access - You cannot delete this transaction.');
      } else {
        setApiError('Failed to delete transaction.');
      }
    }
  };

  // Setup keyboard shortcuts Alt+W, Alt+N, Alt+T, Esc
  useKeyboardShortcuts({
    onAddWallet: () => setActiveModal('wallet'),
    onAddTransaction: () => setActiveModal('transaction'),
    onTransfer: () => setActiveModal('transfer'),
    onEscape: () => {
      setActiveModal(null);
      setDeleteTargetTx(null);
    },
    isUserLoggedIn: true,
  });

  // Group transactions by Date
  const groupTransactionsByDate = (txs) => {
    const groups = {};
    txs.forEach((tx) => {
      const d = tx.date;
      if (!groups[d]) {
        groups[d] = [];
      }
      groups[d].push(tx);
    });

    return Object.keys(groups)
      .sort((a, b) => b.localeCompare(a))
      .map((date) => ({
        date,
        items: groups[date],
      }));
  };

  const groupedTxs = groupTransactionsByDate(transactions);

  if (loading) return <Loading message="Loading your overview dashboard..." />;

  return (
    <div className="main-content">
      <div className="overview-header-row">
        <h1>Overview</h1>
        <div className="overview-actions">
          <button className="btn btn-primary" onClick={() => setActiveModal('transaction')}>
            ➕ Add Transaction
          </button>
          <button className="btn btn-secondary" onClick={() => setActiveModal('transfer')}>
            🔄 Transfer Money
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="alert alert-info" role="alert">
          ℹ️ {successMessage}
        </div>
      )}

      <ErrorMessage message={apiError} />

      {/* Wallets List Section */}
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        My Wallets
        <span className="help-text" style={{ fontWeight: 'normal', color: 'var(--text-secondary)' }}>
          (Press Alt+W to add new)
        </span>
      </h2>
      
      <div className="wallet-card-list">
        {wallets.map((wallet) => (
          <WalletCard key={wallet.id} wallet={wallet} />
        ))}
        <div className="add-wallet-trigger-card" onClick={() => setActiveModal('wallet')} role="button" tabIndex={0}>
          <span>➕</span>
          Add Wallet
        </div>
      </div>

      {/* Recent Transactions List Section */}
      <h2 style={{ marginTop: '32px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        Recent Transactions
        <span className="help-text" style={{ fontWeight: 'normal', color: 'var(--text-secondary)' }}>
          (Double-click item to delete)
        </span>
      </h2>

      {groupedTxs.length === 0 ? (
        <div className="empty-state">No transactions recorded yet.</div>
      ) : (
        <div className="transaction-list-container">
          {groupedTxs.map((group) => (
            <div key={group.date} className="date-group">
              <div className="date-group-header">{formatDate(group.date)}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                {group.items.map((tx) => (
                  <TransactionItem
                    key={tx.id}
                    transaction={tx}
                    onDelete={(target) => setDeleteTargetTx(target)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals & Dialogs */}

      {/* Add Wallet Modal */}
      <Modal
        isOpen={activeModal === 'wallet'}
        title="Add Wallet"
        onClose={() => setActiveModal(null)}
      >
        <AddWalletForm
          currencies={currencies}
          onSubmit={handleAddWallet}
          onCancel={() => setActiveModal(null)}
        />
      </Modal>

      {/* Add Transaction Modal */}
      <Modal
        isOpen={activeModal === 'transaction'}
        title="Add Transaction"
        onClose={() => setActiveModal(null)}
      >
        <AddTransactionForm
          wallets={wallets}
          categories={categories}
          onSubmit={handleAddTransaction}
          onCancel={() => setActiveModal(null)}
        />
      </Modal>

      {/* Transfer Modal */}
      <Modal
        isOpen={activeModal === 'transfer'}
        title="Transfer Money"
        onClose={() => setActiveModal(null)}
      >
        <TransferMoneyForm
          wallets={wallets}
          onTransfer={handleTransfer}
          onCancel={() => setActiveModal(null)}
        />
      </Modal>

      {/* Delete Transaction Confirm Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTargetTx}
        title="Delete Transaction"
        message={`Are you sure you want to delete this transaction of ${deleteTargetTx?.wallet?.currency_code} ${deleteTargetTx?.amount} for "${deleteTargetTx?.category?.name}"?`}
        onConfirm={handleDeleteTransaction}
        onCancel={() => setDeleteTargetTx(null)}
      />
    </div>
  );
};

export default OverviewPage;
