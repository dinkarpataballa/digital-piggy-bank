import api from './client.js';

export const getInterestHistory = (childId) => api.get(`/interest/${childId}/history`).then(r => r.data);
export const runInterest = () => api.post('/interest/run').then(r => r.data);
