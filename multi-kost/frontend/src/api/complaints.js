import api from './axios';

// API manajemen keluhan dan maintenance
export const getComplaints = (params) => api.get('/complaints', { params });
export const getComplaintDetail = (id) => api.get(`/complaints/${id}`);
export const updateComplaintStatus = (id, data) => api.put(`/complaints/${id}/status`, data);
export const createMaintenance = (data) => api.post('/maintenance', data);
