import apiClient from './client';

export const getExpenseReportApi = async (params = {}) => {
  const response = await apiClient.get('/reports/summary-by-category/expense', { params });
  return response.data;
};

export const getIncomeReportApi = async (params = {}) => {
  const response = await apiClient.get('/reports/summary-by-category/income', { params });
  return response.data;
};
