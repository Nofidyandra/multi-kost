import api from './axios';

// API laporan dan dashboard statistik
export const getDashboard = () => api.get('/reports/dashboard');
export const getBillReport = (params) => api.get('/reports/bills', { params });
export const getPaymentReport = (params) => api.get('/reports/payments', { params });
export const getArrearsReport = (params) => api.get('/reports/arrears', { params });
export const getRoomReport = (params) => api.get('/reports/rooms', { params });
export const getComplaintReport = (params) => api.get('/reports/complaints', { params });
