import api from './client.js';

export const getChildren = () => api.get('/children').then(r => r.data);
export const getChild = (id) => api.get(`/children/${id}`).then(r => r.data);
export const createChild = (data) => api.post('/children', data).then(r => r.data);
export const updateChild = (id, data) => api.patch(`/children/${id}`, data).then(r => r.data);
export const updateInterest = (id, data) => api.patch(`/children/${id}/interest`, data).then(r => r.data);
