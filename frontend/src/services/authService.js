import api from '../api/axios'

const authService = {
  login: (credentials) => api.post('/user/admin/login', credentials),
  logout: () => api.get('/user/admin/logout'),
}

export default authService