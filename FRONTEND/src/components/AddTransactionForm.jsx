import React, { useState } from 'react';

const AddTransactionForm = ({
  wallets,
  categories,
  defaultWalletId,
  onSubmit,
  onCancel,
}) => {
  const [walletId, setWalletId] = useState(() => {
    if (defaultWalletId) return defaultWalletId.toString();
    return wallets && wallets.length > 0 ? wallets[0].id.toString() : '';
  });
  
  const [categoryId, setCategoryId] = useState(() => {
    return categories && categories.length > 0 ? categories[0].id.toString() : '';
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
    if (!walletId) {
      errors.wallet_id = ['The selected wallet id is invalid.'];
    }
    if (!categoryId) {
      errors.category_id = ['The selected category id is invalid.'];
    }
    
    const amtVal = parseInt(amount, 10);
    if (isNaN(amtVal) || amtVal < 1) {
      errors.amount = ['The amount field must be at least 1.'];
    }
    if (!date) {
      errors.date = ['The date field must match the format Y-m-d.'];
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    onSubmit(
      {
        wallet_id: walletId,
        category_id: categoryId,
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
        <label className="form-label" htmlFor="txWallet">Wallet</label>
        <select
          id="txWallet"
          className={`form-input ${fieldErrors.wallet_id ? 'is-invalid' : ''}`}
          value={walletId}
          onChange={(e) => setWalletId(e.target.value)}
          required
          disabled={!!defaultWalletId}
        >
          <option value="">-- Select Wallet --</option>
          {wallets && wallets.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name} ({w.currency_code})
            </option>
          ))}
        </select>
        {fieldErrors.wallet_id && (
          <span className="invalid-feedback">{fieldErrors.wallet_id[0]}</span>
        )}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="txCategory">Category</label>
        <select
          id="txCategory"
          className={`form-input ${fieldErrors.category_id ? 'is-invalid' : ''}`}
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          required
        >
          <option value="">-- Select Category --</option>
          {categories && categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.name} ({c.type})
            </option>
          ))}
        </select>
        {fieldErrors.category_id && (
          <span className="invalid-feedback">{fieldErrors.category_id[0]}</span>
        )}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="txAmount">Amount</label>
        <input
          id="txAmount"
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
        <label className="form-label" htmlFor="txDate">Date</label>
        <input
          id="txDate"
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
        <label className="form-label" htmlFor="txNote">Note (Optional)</label>
        <input
          id="txNote"
          type="text"
          className="form-input"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Starbucks, salary payment"
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          Add Transaction
        </button>
      </div>
    </form>
  );
};

export default AddTransactionForm;
