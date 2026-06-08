import React, { useState } from 'react';

const AddWalletForm = ({ currencies, onSubmit, onCancel }) => {
  const [name, setName] = useState('');
  const [currencyCode, setCurrencyCode] = useState(() => {
    return currencies && currencies.length > 0 ? currencies[0].code : '';
  });
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    setFieldErrors({});

    let errors = {};
    if (!name.trim()) {
      errors.name = ['The name field is required.'];
    }
    if (!currencyCode) {
      errors.currency_code = ['The selected currency code is invalid.'];
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    onSubmit(name, currencyCode, setFieldErrors);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label" htmlFor="walletName">Wallet Name</label>
        <input
          id="walletName"
          type="text"
          className={`form-input ${fieldErrors.name ? 'is-invalid' : ''}`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Savings, Cash, Bank"
          required
        />
        {fieldErrors.name && (
          <span className="invalid-feedback">{fieldErrors.name[0]}</span>
        )}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="currencySelect">Currency</label>
        <select
          id="currencySelect"
          className={`form-input ${fieldErrors.currency_code ? 'is-invalid' : ''}`}
          value={currencyCode}
          onChange={(e) => setCurrencyCode(e.target.value)}
          required
        >
          {currencies && currencies.map((c) => (
            <option key={c.id} value={c.code}>
              {c.name} ({c.code})
            </option>
          ))}
        </select>
        {fieldErrors.currency_code && (
          <span className="invalid-feedback">{fieldErrors.currency_code[0]}</span>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          Add Wallet
        </button>
      </div>
    </form>
  );
};

export default AddWalletForm;
