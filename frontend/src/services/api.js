// ============================================================
// FoodBridge AI - Axios API Service
// ============================================================
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1'

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request Interceptor: attach JWT ───────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('fb_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response Interceptor: handle 401 ──────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('fb_token')
      localStorage.removeItem('fb_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ── Auth ───────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
}

// ── Donations ──────────────────────────────────────────────
export const donationsAPI = {
  create: (formData) => api.post('/donations/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  list: (params) => api.get('/donations/', { params }),
  get: (id) => api.get(`/donations/${id}`),
  matchNGOs: (id) => api.get(`/donations/${id}/match`),
  tracking: (id) => api.get(`/donations/${id}/tracking`),
  updateStatus: (id, status) => api.patch(`/donations/${id}/status?new_status=${status}`),
}

// ── AI Prediction ──────────────────────────────────────────
export const predictAPI = {
  predict: (data) => api.post('/predict/', data),
}

// ── Analytics ──────────────────────────────────────────────
export const analyticsAPI = {
  summary: () => api.get('/analytics/summary'),
  weeklyTrend: () => api.get('/analytics/weekly-trend'),
  byCategory: () => api.get('/analytics/by-category'),
  byCity: () => api.get('/analytics/by-city'),
  riskDistribution: () => api.get('/analytics/risk-distribution'),
  mapData: () => api.get('/analytics/map-data'),
}

// ── NGO ────────────────────────────────────────────────────
export const ngoAPI = {
  dashboard: () => api.get('/ngo/dashboard'),
  requestPickup: (donationId) => api.post(`/ngo/pickup/${donationId}`),
  confirmDelivery: (requestId) => api.post(`/ngo/confirm/${requestId}`),
}

// ── Admin ──────────────────────────────────────────────────
export const adminAPI = {
  users: (role) => api.get('/admin/users', { params: { role } }),
  toggleUser: (id) => api.patch(`/admin/users/${id}/toggle`),
  allDonations: () => api.get('/admin/donations/all'),
}

export default api
