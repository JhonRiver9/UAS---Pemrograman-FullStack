import api from './api'
export default {
  create: (payload) => api.post('/rentals', payload),
  mine: () => api.get('/rentals/my'),
  owner: () => api.get('/rentals/owner'),
  history: (id) => api.get(`/rentals/${id}/history`),
  cancel: (id) => api.patch(`/rentals/${id}/cancel`),
  approve: (id) => api.patch(`/rentals/${id}/approve`),
  reject: (id) => api.patch(`/rentals/${id}/reject`),
  confirmReturn: (id) => api.patch(`/rentals/${id}/return`),
}
