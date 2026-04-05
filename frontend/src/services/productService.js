import api from './api';

const productService = {
  async getAll(params = {}) {
    const response = await api.get('/products', { params });
    return response.data;
  },

  async getById(id) {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  async create(data) {
    const response = await api.post('/products', data);
    return response.data;
  },

  async update(id, data) {
    if (data instanceof FormData) {
      const response = await api.post(`/products/${id}`, data);
      return response.data;
    }
    const response = await api.put(`/products/${id}`, data);
    return response.data;
  },

  async delete(id) {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },
};

export default productService;
