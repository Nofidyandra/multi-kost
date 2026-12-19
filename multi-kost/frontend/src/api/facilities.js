import api from './axios';

// API manajemen fasilitas kos
export const getFacilities = (params) => api.get('/facilities', { params });
export const getFacilityDetail = (id) => api.get(`/facilities/${id}`);
export const createFacility = (data) => api.post('/facilities', data);
export const updateFacility = (id, data) => api.put(`/facilities/${id}`, data);
export const deleteFacility = (id) => api.delete(`/facilities/${id}`);
