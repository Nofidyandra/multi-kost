import api from './axios';

// API manajemen data kos
export const getKostList = () => api.get('/kost');
export const getKostDetail = (id) => api.get(`/kost/${id}`);
export const createKost = (data) => api.post('/kost', data);
export const updateKost = (id, data) => api.put(`/kost/${id}`, data);
export const deleteKost = (id) => api.delete(`/kost/${id}`);
