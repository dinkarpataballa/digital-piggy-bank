import api from './client.js';

export const deposit = (data) => api.post('/transactions/deposit', data).then(r => r.data);
export const spend = (data) => api.post('/transactions/spend', data).then(r => r.data);
export const getTransactions = (childId, params) => api.get(`/transactions/${childId}`, { params }).then(r => r.data);
