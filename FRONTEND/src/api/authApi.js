import apiClient from './client';

export const loginApi = async (email, password) => {
  const response = await apiClient.post('/auth/login', { email, password });
  return response.data;
};

export const registerApi = async (fullName, email, password) => {
  const response = await apiClient.post('/auth/register', {
    full_name: fullName,
    email,
    password,
  });
  return response.data;
};

export const logoutApi = async () => {
  const response = await apiClient.post('/auth/logout');
  return response.data;
};
