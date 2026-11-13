import api from './api';

export const getSLAConfig = () => api.get('/sla/config');
export const updateSLAConfig = (priority, data) => api.put(`/sla/config/${priority}`, data);
export const getSLAStats = () => api.get('/sla/stats');
export const getSLAStatus = () => api.get('/sla/status');
export const runSLAEscalation = () => api.post('/sla/run-now');
