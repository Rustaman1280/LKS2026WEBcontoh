import apiClient from './client';

export const getCurrenciesApi = async () => {
  const response = await apiClient.get('/currencies');
  return response.data;
};
