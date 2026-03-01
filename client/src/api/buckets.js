import api from './client.js';

export const getMyBuckets = () => api.get('/buckets').then(r => r.data);
export const getChildBuckets = (childId) => api.get(`/buckets/${childId}`).then(r => r.data);
export const transfer = (data) => api.post('/buckets/transfer', data).then(r => r.data);
