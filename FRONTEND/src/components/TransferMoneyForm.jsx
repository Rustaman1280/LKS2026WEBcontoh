import React, { useState } from 'react';

const TransferMoneyForm = ({
  wallets,
  defaultSourceWalletId,
  onTransfer,
  onCancel,
}) => {
  const [sourceWalletId, setSourceWalletId] = useState(() => {
    if (defaultSourceWalletId) return defaultSourceWalletId.toString();
    return wallets && wallets.length > 0 ? wallets[0].id.toString() : '';
  });

  const [targetWalletId, setTargetWalletId] = useState(() => {
    if (wallets && wallets.length > 1) {
      const match = wallets.find((w) => w.id.toString() !== sourceWalletId);
      return match ? match.id.toString() : '';
    }
    return '';
  });

  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => {
    const today = new Date();
    // Offset local timezone date to avoid UTC date shifting
    const offset = today.getTimezoneOffset();
    const localToday = new Date(today.getTime() - (offset * 60 * 1000));
    return localToday.toISOString().split('T')[0];
  });
  const [note, setNote] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    setFieldErrors({});

    let errors = {};
    if (!sourceWalletId) {
      errors.source_wallet_id = ['The source wallet is required.'];
    }
    if (!targetWalletId) {
      errors.target_wallet_id = ['The target wallet is required.'];
    }
    if (sourceWalletId && targetWalletId && sourceWalletId === targetWalletId) {
      errors.target_wallet_id = ['Source wallet and target wallet cannot be the same.'];
    }
    
    const amtVal = parseInt(amount, 10);
    if (isNaN(amtVal) || amtVal < 1) {
      errors.amount = ['The amount must be at least 1.'];
    }
    if (!date) {
      errors.date = ['The date is required.'];
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    onTransfer(
      {
        source_wallet_id: sourceWalletId,
        target_wallet_id: targetWalletId,
        amount,
        date,
        note,
      },
      setFieldErrors
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label" htmlFor="tfSourceWallet">Source Wallet</label>
        <select
          id="tfSourceWallet"
          className={`form-input ${fieldErrors.source_wallet_id ? 'is-invalid' : ''}`}
          value={sourceWalletId}
          onChange={(e) => {
            const val = e.target.value;
            setSourceWalletId(val);
            if (val === targetWalletId) {
              setTargetWalletId('');
            }
          }}
          required
          disabled={!!defaultSourceWalletId}
        >
          <option value="">-- Select Source Wallet --</option>
          {wallets && wallets.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name} ({w.currency_code})
            </option>
          ))}
        </select>
        {fieldErrors.source_wallet_id && (
          <span className="invalid-feedback">{fieldErrors.source_wallet_id[0]}</span>
        )}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="tfTargetWallet">Target Wallet</label>
        <select
          id="tfTargetWallet"
          className={`form-input ${fieldErrors.target_wallet_id ? 'is-invalid' : ''}`}
          value={targetWalletId}
          onChange={(e) => setTargetWalletId(e.target.value)}
          required
        >
          <option value="">-- Select Target Wallet --</option>
          {wallets && wallets
            .filter((w) => w.id.toString() !== sourceWalletId)
            .map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.currency_code})
              </option>
            ))}
        </select>
        {fieldErrors.target_wallet_id && (
          <span className="invalid-feedback">{fieldErrors.target_wallet_id[0]}</span>
        )}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="tfAmount">Amount</label>
        <input
          id="tfAmount"
          type="number"
          min="1"
          className={`form-input ${fieldErrors.amount ? 'is-invalid' : ''}`}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="e.g. 50000"
          required
        />
        {fieldErrors.amount && (
          <span className="invalid-feedback">{fieldErrors.amount[0]}</span>
        )}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="tfDate">Date</label>
        <input
          id="tfDate"
          type="date"
          className={`form-input ${fieldErrors.date ? 'is-invalid' : ''}`}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
        {fieldErrors.date && (
          <span className="invalid-feedback">{fieldErrors.date[0]}</span>
        )}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="tfNote">Note (Optional)</label>
        <input
          id="tfNote"
          type="text"
          className="form-input"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Monthly transfer"
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          Transfer
        </button>
      </div>
    </form>
  );
};

export default TransferMoneyForm;
