import api from './axios';

// API manajemen pembayaran tagihan
export const getPayments = (params) => api.get('/payments', { params });
export const getPaymentDetail = (id) => api.get(`/payments/${id}`);
export const createPayment = (data) => api.post('/payments', data);
export const cancelPayment = (id) => api.post(`/payments/${id}/cancel`);
