import api from './api';

export const getAllUsers = async (params = {}) => {
  return await api.get('/users', { params });
};

export const createStaffOrAdmin = async (userData) => {
  return await api.post('/users/create-staff', userData);
};

export const getUserById = async (id) => {
  return await api.get(`/users/${id}`);
};

export const changeUserRole = async (id, role) => {
  return await api.put(`/users/${id}/role`, { role });
};

export const toggleUserStatus = async (id, isActive) => {
  return await api.put(`/users/${id}/status`, { isActive });
};

export const deleteUser = async (id) => {
  return await api.delete(`/users/${id}`);
};
