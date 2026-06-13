import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE = `${BACKEND_URL}/api`;

export { API_BASE };

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('woo_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalize errors
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const detail = err?.response?.data?.detail || err?.message || 'Erreur réseau';
    return Promise.reject(new Error(typeof detail === 'string' ? detail : 'Erreur'));
  }
);

export const auth = {
  register: (email, password, name) => api.post('/auth/register', { email, password, name }).then((r) => r.data),
  login: (email, password) => api.post('/auth/login', { email, password }).then((r) => r.data),
  googleSession: (session_id) => api.post('/auth/google/session', { session_id }).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  changePassword: (current_password, new_password) =>
    api.post('/auth/change-password', { current_password, new_password }).then((r) => r.data),
};

export const orders = {
  create: (payload) => api.post('/orders', payload).then((r) => r.data),
  mine: () => api.get('/orders/me').then((r) => r.data),
};

export const topups = {
  create: (payload) => api.post('/topups', payload).then((r) => r.data),
  mine: () => api.get('/topups/me').then((r) => r.data),
};

export const admin = {
  dashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  listUsers: (params) => api.get('/admin/users', { params }).then((r) => r.data),
  getUser: (id) => api.get(`/admin/users/${id}`).then((r) => r.data),
  blockUser: (id) => api.post(`/admin/users/${id}/block`).then((r) => r.data),
  unblockUser: (id) => api.post(`/admin/users/${id}/unblock`).then((r) => r.data),
  suspendUser: (id, days) => api.post(`/admin/users/${id}/suspend`, { days }).then((r) => r.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((r) => r.data),
  listOrders: (params) => api.get('/admin/orders', { params }).then((r) => r.data),
  getOrder: (id) => api.get(`/admin/orders/${id}`).then((r) => r.data),
  validateOrder: (id) => api.post(`/admin/orders/${id}/validate`).then((r) => r.data),
  cancelOrder: (id) => api.post(`/admin/orders/${id}/cancel`).then((r) => r.data),
  deliverOrder: (id) => api.post(`/admin/orders/${id}/deliver`).then((r) => r.data),
  listTopups: () => api.get('/admin/topups').then((r) => r.data),
  validateTopup: (id) => api.post(`/admin/topups/${id}/validate`).then((r) => r.data),
  rejectTopup: (id) => api.post(`/admin/topups/${id}/reject`).then((r) => r.data),

  // Products
  listProducts: (params) => api.get('/admin/products', { params }).then((r) => r.data),
  createProduct: (payload) => api.post('/admin/products', payload).then((r) => r.data),
  updateProduct: (id, payload) => api.put(`/admin/products/${id}`, payload).then((r) => r.data),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`).then((r) => r.data),
  toggleProduct: (id) => api.post(`/admin/products/${id}/toggle`).then((r) => r.data),

  // Categories
  createCategory: (payload) => api.post('/admin/categories', payload).then((r) => r.data),
  updateCategory: (id, payload) => api.put(`/admin/categories/${id}`, payload).then((r) => r.data),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`).then((r) => r.data),

  // Settings
  updateSettings: (payload) => api.put('/admin/settings', payload).then((r) => r.data),

  // Reports
  finance: () => api.get('/admin/reports/finance').then((r) => r.data),
  exportUrl: (kind) => `${API_BASE}/admin/reports/export?kind=${kind}`,

  // Upload (image)
  upload: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return api
      .post('/admin/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data);
  },
};

export const catalog = {
  products: (params) => api.get('/products', { params }).then((r) => r.data),
  product: (id) => api.get(`/products/${id}`).then((r) => r.data),
  categories: () => api.get('/categories').then((r) => r.data),
  settings: () => api.get('/settings').then((r) => r.data),
  reviews: (productId) => api.get(`/products/${productId}/reviews`).then((r) => r.data),
};

export const reviews = {
  canRate: (productId) => api.get(`/products/${productId}/can-rate`).then((r) => r.data),
  rate: (productId, rating, comment) =>
    api.post(`/products/${productId}/rate`, { rating, comment }).then((r) => r.data),
};

export default api;
