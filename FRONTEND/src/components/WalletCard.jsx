import React from 'react';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '../utils/formatCurrency';

const WalletCard = ({ wallet }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/wallets/${wallet.id}`);
  };

  return (
    <div className="wallet-card" onClick={handleClick} role="button" tabIndex={0}>
      <div>
        <div className="wallet-card-name">{wallet.name}</div>
        <div className="wallet-card-balance">
          {formatCurrency(wallet.balance, wallet.currency_code)}
        </div>
      </div>
      <div className="wallet-card-currency">
        {wallet.currency_code}
      </div>
    </div>
  );
};

export default WalletCard;
