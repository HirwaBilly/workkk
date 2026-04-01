import api from '../api/axios'

const postService = {
  getAll: () => api.get('/post'),
  create: (data) => api.post('/post', data),
  update: (id, data) => api.put(`/post/${id}`, data),
  delete: (id) => api.delete(`/post/${id}`),
}

export default postService
