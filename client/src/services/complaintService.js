import api from './api';

export const createComplaint = async (formData) => {
  return await api.post('/complaints', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const getComplaints = async (params = {}) => {
  return await api.get('/complaints', { params });
};

export const getMyComplaints = async (params = {}) => {
  return await api.get('/complaints/my-complaints', { params });
};

export const getAssignedComplaints = async (params = {}) => {
  return await api.get('/complaints/assigned-to-me', { params });
};

export const getComplaintById = async (id) => {
  return await api.get(`/complaints/${id}`);
};

export const updateComplaint = async (id, data) => {
  if (data instanceof FormData) {
    return await api.put(`/complaints/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  }
  return await api.put(`/complaints/${id}`, data);
};

export const deleteComplaint = async (id) => {
  return await api.delete(`/complaints/${id}`);
};

export const assignComplaint = async (id, staffId, note) => {
  return await api.put(`/complaints/${id}/assign`, { staffId, note });
};

export const updateComplaintStatus = async (id, data) => {
  // If data is FormData (has resolution proof image)
  if (data instanceof FormData) {
    return await api.put(`/complaints/${id}/status`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  }
  return await api.put(`/complaints/${id}/status`, data);
};

export const addRemark = async (id, note) => {
  return await api.post(`/complaints/${id}/remark`, { note });
};

export const rateComplaint = async (id, rating, feedback) => {
  return await api.post(`/complaints/${id}/rate`, { rating, feedback });
};
