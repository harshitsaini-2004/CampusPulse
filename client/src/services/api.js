import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Send httpOnly cookies (for refresh token)
  timeout: 15000,
});

// Request interceptor: attach bearer access token if present in localStorage or memory
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('cp_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: extract response payload or error message
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  async (error) => {
    // Standardize error message extraction
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred';
    
    // Attach friendly message to the error object
    error.friendlyMessage = message;
    return Promise.reject(error);
  }
);

export default api;

