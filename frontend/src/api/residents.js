import api from './axios';

// API manajemen penghuni kos
export const getResidents = (params) => api.get('/residents', { params });
export const getResidentDetail = (id) => api.get(`/residents/${id}`);
export const createResident = (data) => api.post('/residents', data);
export const updateResident = (id, data) => api.put(`/residents/${id}`, data);
export const checkoutResident = (id) => api.post(`/residents/${id}/checkout`);
export const getResidentHistory = (id) => api.get(`/residents/${id}/history`);
