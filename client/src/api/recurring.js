import api from './client.js';

export const getRecurring = () => api.get('/recurring').then(r => r.data);
export const createRecurring = (data) => api.post('/recurring', data).then(r => r.data);
export const updateRecurring = (id, data) => api.patch(`/recurring/${id}`, data).then(r => r.data);
export const deleteRecurring = (id) => api.delete(`/recurring/${id}`);
