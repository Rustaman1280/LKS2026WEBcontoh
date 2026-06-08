import apiClient from './client';

export const getWalletsApi = async () => {
  const response = await apiClient.get('/wallets');
  return response.data;
};

export const addWalletApi = async (name, currencyCode) => {
  const response = await apiClient.post('/wallets', {
    name,
    currency_code: currencyCode,
  });
  return response.data;
};

export const getWalletDetailApi = async (walletId) => {
  const response = await apiClient.get(`/wallets/${walletId}`);
  return response.data;
};

export const updateWalletApi = async (walletId, name) => {
  const response = await apiClient.put(`/wallets/${walletId}`, { name });
  return response.data;
};

export const deleteWalletApi = async (walletId) => {
  const response = await apiClient.delete(`/wallets/${walletId}`);
  return response.data;
};
