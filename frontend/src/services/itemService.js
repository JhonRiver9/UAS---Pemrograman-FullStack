import api from './api'
export default {
  list: (params = {}) => api.get('/items', { params }),
  detail: (id) => api.get(`/items/${id}`),
  mine: () => api.get('/items/owner/mine'),
  create: (payload) => api.post('/items', payload),
  update: (id, payload) => api.put(`/items/${id}`, payload),
  remove: (id) => api.delete(`/items/${id}`),
}
