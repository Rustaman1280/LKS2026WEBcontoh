import axios from 'axios';
import { API_BASE_URL } from '../config/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to insert Sanctum Token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('pintar_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle 401 Unauthenticated globally
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('pintar_token');
      localStorage.removeItem('pintar_user');
      
      // Perform full page redirect to /login to clear memory state
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
export const handleApiError = (error) => {
  if (error.response) {
    const status = error.response.status;
    const data = error.response.data;
    
    if (status === 422) {
      return {
        type: 'validation',
        message: data.message || 'Invalid field',
        errors: data.errors || {}
      };
    } else if (status === 401) {
      return {
        type: 'unauthenticated',
        message: 'Unauthenticated.'
      };
    } else if (status === 403) {
      return {
        type: 'forbidden',
        message: 'Forbidden access'
      };
    } else if (status === 404) {
      return {
        type: 'notfound',
        message: 'Data not found'
      };
    }
  }
  return {
    type: 'error',
    message: 'Something went wrong'
  };
};
