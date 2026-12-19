import api from './axios';

// API portal penghuni (self-service)
export const getPortalDashboard = () => api.get('/portal/dashboard');
export const getPortalBills = () => api.get('/portal/bills');
export const getPortalPayments = () => api.get('/portal/payments');
export const getPortalComplaints = () => api.get('/portal/complaints');
export const createPortalComplaint = (data) => api.post('/portal/complaints', data);
