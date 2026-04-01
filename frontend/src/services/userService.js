import api from '../api/axios'

const userService = {
  getAll: () => api.get('/user'),
  create: (data) => api.post('/user', data),
  update: (id, data) => api.put(`/user/${id}`, data),
  delete: (id) => api.delete(`/user/${id}`),
}

export default userService
