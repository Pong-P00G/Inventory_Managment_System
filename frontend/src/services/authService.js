import api from './api';

const authService = {
  async login(email, password) {
    const response = await api.post('/login', { email, password });
    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token);
    }
    return response.data;
  },

  async register(userData) {
    const response = await api.post('/register', userData);
    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token);
    }
    return response.data;
  },

  async logout() {
    try {
      await api.post('/logout');
    } finally {
      localStorage.removeItem('token');
    }
  },

  async getCurrentUser() {
    const response = await api.get('/user');
    return response.data;
  },
};

export default authService;
