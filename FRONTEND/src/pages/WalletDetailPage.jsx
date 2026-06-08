import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getWalletDetailApi, updateWalletApi, deleteWalletApi, getWalletsApi } from '../api/walletApi';
import { getTransactionsApi, addTransactionApi, deleteTransactionApi } from '../api/transactionApi';
import { getCategoriesApi } from '../api/categoryApi';
import { getExpenseReportApi, getIncomeReportApi } from '../api/reportApi';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';

import TransactionItem from '../components/TransactionItem';
import MonthYearFilter from '../components/MonthYearFilter';
import DoughnutChart from '../components/DoughnutChart';
import Modal from '../components/Modal';
import AddTransactionForm from '../components/AddTransactionForm';
import TransferMoneyForm from '../components/TransferMoneyForm';
import ConfirmDialog from '../components/ConfirmDialog';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

const WalletDetailPage = () => {
  useDocumentTitle('Detail Wallet');

  const { walletId } = useParams();
  const navigate = useNavigate();

  const [wallet, setWallet] = useState(null);
  const [wallets, setWallets] = useState([]); // List for transfers
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [expenseSummary, setExpenseSummary] = useState([]);
  const [incomeSummary, setIncomeSummary] = useState([]);

  // Loading & error states
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Period filters state: default to current month and year
  const [period, setPeriod] = useState(() => {
    const today = new Date();
    return {
      month: today.getMonth() + 1,
      year: today.getFullYear(),
    };
  });

  // Edit Wallet Name state
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState('');

  // Modals state
  const [activeModal, setActiveModal] = useState(null); // 'transaction', 'transfer'
  const [deleteTargetTx, setDeleteTargetTx] = useState(null);
  const [confirmDeleteWallet, setConfirmDeleteWallet] = useState(false);

  // Fetch all wallet details and monthly data
  const fetchPageData = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      // 1. Fetch static or general data (wallet details, categories, all wallets)
      const [walletRes, walletsRes, categoriesRes] = await Promise.all([
        getWalletDetailApi(walletId),
        getWalletsApi(),
        getCategoriesApi(),
      ]);

      setWallet(walletRes.data);
      setTempName(walletRes.data.name);
      setWallets(walletsRes.data.wallets || []);
      setCategories(categoriesRes.data.categories || []);

      // 2. Fetch period-dependent data (transactions, reports)
      const [txsRes, expenseRes, incomeRes] = await Promise.all([
        getTransactionsApi({
          month: period.month,
          year: period.year,
          per_page: 100, // Fetch large limit to filter in frontend
        }),
        getExpenseReportApi({ month: period.month, year: period.year }),
        getIncomeReportApi({ month: period.month, year: period.year }),
      ]);

      // Filter transactions for this wallet only
      const walletTxs = (txsRes.data || []).filter(
        (tx) => tx.wallet_id.toString() === walletId.toString()
      );
      setTransactions(walletTxs);

      setExpenseSummary(expenseRes.data.summary || []);
      setIncomeSummary(incomeRes.data.summary || []);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 403) {
        setApiError('Forbidden access - You do not own this wallet.');
      } else if (err.response && err.response.status === 404) {
        setApiError('Wallet not found.');
      } else {
        setApiError('Failed to load wallet detail data.');
      }
    } finally {
      setLoading(false);
    }
  }, [walletId, period.month, period.year]);

  useEffect(() => {
    fetchPageData();
  }, [fetchPageData]);

  // Success flash helper
  const triggerSuccessFlash = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  // 1. Rename / Edit Wallet Name
  const handleNameKeyDown = async (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      // If name is empty, trigger delete confirmation dialog!
      if (!tempName.trim()) {
        setIsEditingName(false);
        setConfirmDeleteWallet(true);
        return;
      }

      setLoading(true);
      try {
        const res = await updateWalletApi(walletId, tempName.trim());
        setWallet(res.data);
        setIsEditingName(false);
        triggerSuccessFlash('Wallet name updated successfully!');
        // Refresh details
        fetchPageData();
      } catch (err) {
        console.error(err);
        setApiError('Failed to update wallet name.');
        setIsEditingName(false);
      } finally {
        setLoading(false);
      }
    } else if (e.key === 'Escape') {
      setTempName(wallet?.name || '');
      setIsEditingName(false);
    }
  };

  // 2. Delete Wallet
  const handleDeleteWallet = async () => {
    setConfirmDeleteWallet(false);
    setLoading(true);
    try {
      await deleteWalletApi(walletId);
      navigate('/');
    } catch (err) {
      console.error(err);
      setApiError('Failed to delete wallet.');
      setLoading(false);
    }
  };

  // 3. Add Transaction (locked to current wallet)
  const handleAddTransaction = async (txData, setFieldErrors) => {
    try {
      await addTransactionApi(txData);
      setActiveModal(null);
      triggerSuccessFlash('Transaction added successfully!');
      fetchPageData(); // Re-fetch
    } catch (err) {
      if (err.response && err.response.status === 422) {
        setFieldErrors(err.response.data.errors || {});
      } else {
        setApiError('Failed to add transaction.');
      }
    }
  };

  // 4. Delete Transaction
  const handleDeleteTransaction = async () => {
    if (!deleteTargetTx) return;
    try {
      await deleteTransactionApi(deleteTargetTx.id);
      setDeleteTargetTx(null);
      triggerSuccessFlash('Transaction deleted successfully!');
      fetchPageData(); // Re-fetch
    } catch (err) {
      console.error(err);
      setDeleteTargetTx(null);
      setApiError('Failed to delete transaction.');
    }
  };

  // 5. Transfer Money (2 POST transactions)
  const handleTransfer = async (transferData, setFieldErrors) => {
    try {
      const outgoingCategory = categories.find(c => c.name === 'Outgoing Transfer' && c.type === 'EXPENSE');
      const incomingCategory = categories.find(c => c.name === 'Incoming Transfer' && c.type === 'INCOME');

      if (!outgoingCategory || !incomingCategory) {
        setApiError('Transfer categories (Outgoing/Incoming Transfer) not found on database.');
        setActiveModal(null);
        return;
      }

      const targetWalletName = wallets.find(w => w.id.toString() === transferData.target_wallet_id.toString())?.name;

      // POST 1: Outgoing transaction
      await addTransactionApi({
        wallet_id: walletId,
        category_id: outgoingCategory.id,
        amount: transferData.amount,
        date: transferData.date,
        note: transferData.note || `Transfer to ${targetWalletName || 'Target Wallet'}`,
      });

      // POST 2: Incoming transaction
      await addTransactionApi({
        wallet_id: transferData.target_wallet_id,
        category_id: incomingCategory.id,
        amount: transferData.amount,
        date: transferData.date,
        note: transferData.note || `Transfer from ${wallet?.name || 'Source Wallet'}`,
      });

      setActiveModal(null);
      triggerSuccessFlash('Transfer executed successfully!');
      fetchPageData(); // Re-fetch
    } catch (err) {
      if (err.response && err.response.status === 422) {
        setFieldErrors(err.response.data.errors || {});
      } else {
        setApiError('Transfer failed during execution.');
        setActiveModal(null);
      }
    }
  };

  // Keyboard Shortcuts hook Alt+W (ignore/redirect, or handle), Alt+N, Alt+T, Esc
  useKeyboardShortcuts({
    onAddWallet: () => {
      // ALT+W should navigate back to / or trigger wallet creation there
      navigate('/');
    },
    onAddTransaction: () => setActiveModal('transaction'),
    onTransfer: () => setActiveModal('transfer'),
    onEscape: () => {
      setActiveModal(null);
      setDeleteTargetTx(null);
      setConfirmDeleteWallet(false);
      setIsEditingName(false);
    },
    isUserLoggedIn: true,
  });

  // Group transactions by date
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

  if (loading && !wallet) return <Loading message="Loading wallet details..." />;

  return (
    <div className="main-content">
      {/* Detail Header Row */}
      <div className="detail-header">
        <button className="back-btn" onClick={() => navigate('/')} title="Back to overview">
          ⬅
        </button>
        <div>
          {isEditingName ? (
            <input
              type="text"
              className="wallet-detail-name-input"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onKeyDown={handleNameKeyDown}
              onBlur={() => {
                setTempName(wallet?.name || '');
                setIsEditingName(false);
              }}
              autoFocus
            />
          ) : (
            <div
              className="wallet-detail-name-clickable"
              onClick={() => setIsEditingName(true)}
              title="Click to rename wallet"
            >
              {wallet?.name}
            </div>
          )}
          <div className="wallet-detail-meta">
            Currency: {wallet?.currency_code} (Click name to edit, clear & Enter to delete)
          </div>
        </div>
      </div>

      {successMessage && (
        <div className="alert alert-info" role="alert">
          ℹ️ {successMessage}
        </div>
      )}

      <ErrorMessage message={apiError} />

      {/* Main Stats Card */}
      <div className="wallet-detail-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Current Balance
            </div>
            <div className="wallet-detail-balance">
              {wallet && formatCurrency(wallet.balance, wallet.currency_code)}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-primary" onClick={() => setActiveModal('transaction')}>
              ➕ Add Transaction
            </button>
            <button className="btn btn-secondary" onClick={() => setActiveModal('transfer')}>
              🔄 Transfer Money
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Period Selection */}
      <MonthYearFilter
        month={period.month}
        year={period.year}
        onChange={(newPeriod) => setPeriod(newPeriod)}
      />

      {/* Charts Display Grid */}
      <div className="charts-container">
        <DoughnutChart
          summary={expenseSummary}
          title="Expense by Category"
        />
        <DoughnutChart
          summary={incomeSummary}
          title="Income by Category"
        />
      </div>

      {/* Transactions List */}
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        Transactions in this Period
        <span className="help-text" style={{ fontWeight: 'normal', color: 'var(--text-secondary)' }}>
          (Double-click item to delete)
        </span>
      </h2>

      {groupedTxs.length === 0 ? (
        <div className="empty-state">No transactions recorded in this period.</div>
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

      {/* Add Transaction Modal */}
      <Modal
        isOpen={activeModal === 'transaction'}
        title="Add Transaction"
        onClose={() => setActiveModal(null)}
      >
        <AddTransactionForm
          wallets={wallets}
          categories={categories}
          defaultWalletId={walletId}
          onSubmit={handleAddTransaction}
          onCancel={() => setActiveModal(null)}
        />
      </Modal>

      {/* Transfer Money Modal */}
      <Modal
        isOpen={activeModal === 'transfer'}
        title="Transfer Money"
        onClose={() => setActiveModal(null)}
      >
        <TransferMoneyForm
          wallets={wallets}
          defaultSourceWalletId={walletId}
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

      {/* Delete Wallet Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDeleteWallet}
        title="Delete Wallet"
        message={`Are you sure you want to delete the wallet "${wallet?.name}" and all its transaction history? This action is irreversible.`}
        onConfirm={handleDeleteWallet}
        onCancel={() => setConfirmDeleteWallet(false)}
      />
    </div>
  );
};

export default WalletDetailPage;
