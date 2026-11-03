import api from './api';

export const loginUser = async (credentials) => {
  return await api.post('/auth/login', credentials);
};

export const registerUser = async (userData) => {
  return await api.post('/auth/register', userData);
};

export const logoutUser = async () => {
  return await api.post('/auth/logout');
};

export const getMe = async () => {
  return await api.get('/auth/me');
};

export const refreshToken = async () => {
  return await api.post('/auth/refresh-token');
};

export const forgotPassword = async (email) => {
  return await api.post('/auth/forgot-password', { email });
};

export const resetPassword = async (token, password) => {
  return await api.post(`/auth/reset-password/${token}`, { password });
};

export const updateProfile = async (profileData) => {
  return await api.put('/auth/update-profile', profileData);
};

export const updatePassword = async (passwordData) => {
  return await api.put('/auth/update-password', passwordData);
};

