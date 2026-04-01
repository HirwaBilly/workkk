import api from '../api/axios'

const departmentService = {
  getAll: () => api.get('/department/getAll'),
  create: (data) => api.post('/department', data),
  update: (id, data) => api.put(`/department/${id}`, data),
  delete: (id) => api.delete(`/department/${id}`),
}

export default departmentService