import apiClient from './client';

export const getTransactionsApi = async (params = {}) => {
  const response = await apiClient.get('/transactions', { params });
  return response.data;
};

export const addTransactionApi = async ({ wallet_id, category_id, amount, date, note }) => {
  const response = await apiClient.post('/transactions', {
    wallet_id: parseInt(wallet_id, 10),
    category_id: parseInt(category_id, 10),
    amount: parseInt(amount, 10),
    date,
    note: note || null,
  });
  return response.data;
};

export const deleteTransactionApi = async (transactionId) => {
  const response = await apiClient.delete(`/transactions/${transactionId}`);
  return response.data;
};
