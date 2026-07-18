import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user?.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Auto logout on token expiry
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ============================
// AUTH API
// ============================
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
  updateProfile: (id, formData) =>
    api.put(`/users/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

// ============================
// POSTS API
// ============================
export const postsAPI = {
  getAll: (page = 1, feed = false) =>
    api.get(`/posts?page=${page}&limit=10&feed=${feed}`),
  getById: (id) => api.get(`/posts/${id}`),
  create: (formData) =>
    api.post('/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, data) => api.put(`/posts/${id}`, data),
  delete: (id) => api.delete(`/posts/${id}`),
  like: (id) => api.put(`/posts/like/${id}`),
  addComment: (id, text) => api.post(`/posts/comment/${id}`, { text }),
  deleteComment: (postId, commentId) => api.delete(`/posts/comment/${postId}/${commentId}`),
  bookmark: (id) => api.put(`/posts/bookmark/${id}`),
};

// ============================
// USERS API
// ============================
export const usersAPI = {
  getById: (id) => api.get(`/users/${id}`),
  update: (id, formData) =>
    api.put(`/users/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  follow: (id) => api.put(`/users/follow/${id}`),
  getPosts: (id, page = 1) => api.get(`/users/${id}/posts?page=${page}`),
  getSuggestions: () => api.get('/users/suggestions'),
  getBookmarks: () => api.get('/users/bookmarks'),
};

// ============================
// NOTIFICATIONS API
// ============================
export const notificationsAPI = {
  getAll: (page = 1) => api.get(`/notifications?page=${page}`),
  markRead: (id) => api.put(`/notifications/read/${id}`),
  markAllRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

// ============================
// SEARCH API
// ============================
export const searchAPI = {
  global: (q) => api.get(`/search?q=${encodeURIComponent(q)}`),
  users: (q, page = 1) => api.get(`/search/users?q=${encodeURIComponent(q)}&page=${page}`),
  posts: (q, page = 1) => api.get(`/search/posts?q=${encodeURIComponent(q)}&page=${page}`),
};

export default api;
