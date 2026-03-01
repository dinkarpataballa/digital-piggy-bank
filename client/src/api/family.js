import api from './client.js';

export const getFamily = () => api.get('/family').then(r => r.data);
export const createInvite = () => api.post('/family/invite').then(r => r.data);
export const getInvites = () => api.get('/family/invites').then(r => r.data);
