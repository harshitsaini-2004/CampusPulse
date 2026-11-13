import api from './api';

export const createEquipment = async (data) => {
  return await api.post('/equipment', data);
};

export const getAllEquipment = async (params = {}) => {
  return await api.get('/equipment', { params });
};

export const getEquipmentById = async (id) => {
  return await api.get(`/equipment/${id}`);
};

export const getEquipmentBySerial = async (serialNo) => {
  return await api.get(`/equipment/by-serial/${serialNo}`);
};

export const updateEquipment = async (id, data) => {
  return await api.put(`/equipment/${id}`, data);
};

export const deleteEquipment = async (id) => {
  return await api.delete(`/equipment/${id}`);
};

export const downloadEquipmentQRUrl = (id) => {
  return `/api/v1/equipment/${id}/qr`;
};

export const downloadEquipmentQR = async (id) => {
  return await api.get(`/equipment/${id}/qr`, { responseType: 'blob' });
};
