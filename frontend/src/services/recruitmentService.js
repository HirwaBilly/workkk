import api from '../api/axios'

const recruitmentService = {
  getAll: () => api.get('/recruitment'),
  create: (data) => api.post('/recruitment', data),
  update: (id, data) => api.put(`/recruitment/${id}`, data),
  delete: (id) => api.delete(`/recruitment/${id}`),
}

export default recruitmentService
