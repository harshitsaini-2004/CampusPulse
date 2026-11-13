import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
  timeout: 15000,
});

let refreshPromise = null;

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cp_access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const message = error.response?.data?.message || error.message || 'An unexpected network error occurred';
    error.friendlyMessage = message;
    const config = error.config;
    const url = config?.url || '';
    const shouldRefresh =
      error.response?.status === 401 &&
      !config?._retry &&
      !/\/auth\/(login|register|refresh-token)/.test(url) &&
      /expired|Invalid access token/i.test(message);

    if (!shouldRefresh) return Promise.reject(error);
    config._retry = true;
    refreshPromise ||= api.post('/auth/refresh-token').then((response) => {
      const token = response.data.accessToken;
      localStorage.setItem('cp_access_token', token);
      window.dispatchEvent(new Event('cp:token-refreshed'));
      return token;
    }).finally(() => {
      refreshPromise = null;
    });

    try {
      const token = await refreshPromise;
      config.headers.Authorization = `Bearer ${token}`;
      return api(config);
    } catch (refreshError) {
      localStorage.removeItem('cp_access_token');
      toast.error('Session expired');
      window.location.assign('/login');
      return Promise.reject(refreshError);
    }
  }
);

export default api;
