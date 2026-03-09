import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// Business API
export const businessAPI = {
  getAll: (params) => api.get('/businesses', { params }),
  getFeatured: () => api.get('/businesses/featured'),
  getCategories: () => api.get('/businesses/categories'),
  getBySlug: (slug) => api.get(`/businesses/${slug}`),
  create: (data) => api.post('/businesses', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id, data) => api.put(`/businesses/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (id) => api.delete(`/businesses/${id}`),
  toggleBookmark: (id) => api.post(`/businesses/${id}/bookmark`),
};

// Review API
export const reviewAPI = {
  create: (data) => api.post('/reviews', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getByBusiness: (businessId, params) => api.get(`/reviews/business/${businessId}`, { params }),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
  toggleHelpful: (id) => api.put(`/reviews/${id}/helpful`),
  respond: (id, data) => api.post(`/reviews/${id}/respond`, data),
};

// User API
export const userAPI = {
  getProfile: (id) => api.get(`/users/${id}`),
};

export default api;
