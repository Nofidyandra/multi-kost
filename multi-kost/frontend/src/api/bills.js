import api from './axios';

// API manajemen tagihan penghuni
export const getBills = (params) => api.get('/bills', { params });
export const getBillDetail = (id) => api.get(`/bills/${id}`);
export const createBill = (data) => api.post('/bills', data);
export const updateBill = (id, data) => api.put(`/bills/${id}`, data);
export const deleteBill = (id) => api.delete(`/bills/${id}`);
export const bulkGenerateBills = (data) => api.post('/bills/bulk-generate', data);
