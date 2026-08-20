import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (email, password) => apiClient.post('/auth/login', { email, password }),
  getMe: () => apiClient.get('/auth/me'),
  updateProfile: (data) => apiClient.put('/auth/profile', data),
  logout: () => apiClient.post('/auth/logout')
};

// NGO endpoints
export const ngoAPI = {
  getDashboard: () => apiClient.get('/ngo/dashboard'),
  createNeed: (data) => apiClient.post('/ngo/needs', data),
  getNeeds: (params) => apiClient.get('/ngo/needs', { params }),
  getNeedDetail: (id) => apiClient.get(`/ngo/needs/${id}`),
  updateNeed: (id, data) => apiClient.put(`/ngo/needs/${id}`, data),
  deleteNeed: (id) => apiClient.delete(`/ngo/needs/${id}`),
  getAssignments: (params) => apiClient.get('/ngo/assignments', { params }),
  updateAssignment: (id, data) => apiClient.put(`/ngo/assignments/${id}`, data),
  getAnalytics: (params) => apiClient.get('/ngo/analytics', { params }),
  getNotifications: (params) => apiClient.get('/ngo/notifications', { params }),
  markNotificationAsRead: (id) => apiClient.put(`/ngo/notifications/${id}/read`),
  markAllNotificationsAsRead: () => apiClient.put('/ngo/notifications/mark-all-read'),
  getUnreadCount: () => apiClient.get('/ngo/notifications/count/unread')
};

// Volunteer endpoints
export const volunteerAPI = {
  browseNeeds: (params) => apiClient.get('/volunteer/needs', { params }),
  getNeedDetail: (id) => apiClient.get(`/volunteer/needs/${id}`),
  applyToNeed: (id) => apiClient.post(`/volunteer/needs/${id}/apply`),
  declineNeed: (id, data) => apiClient.post(`/volunteer/needs/${id}/decline`, data),
  getMyTasks: (params) => apiClient.get('/volunteer/tasks', { params }),
  getTaskDetail: (id) => apiClient.get(`/volunteer/tasks/${id}`),
  updateTaskStatus: (id, data) => apiClient.put(`/volunteer/tasks/${id}/status`, data),
  getProfile: () => apiClient.get('/volunteer/profile'),
  updateProfile: (data) => apiClient.put('/volunteer/profile', data),
  getNotifications: (params) => apiClient.get('/volunteer/notifications', { params }),
  markNotificationAsRead: (id) => apiClient.put(`/volunteer/notifications/${id}/read`),
  markAllNotificationsAsRead: () => apiClient.put('/volunteer/notifications/mark-all-read'),
  getUnreadCount: () => apiClient.get('/volunteer/notifications/count/unread')
};

// AI endpoints
export const aiAPI = {
  parseText: (text) => apiClient.post('/ai/parse-text', { text }),
  autofillNeed: (text) => apiClient.post('/ai/autofill-need', { text }),
  matchVolunteers: (needId, topN) => apiClient.post(`/ai/match-volunteers/${needId}`, { topN }),
  prioritizeNeeds: (needIds) => apiClient.post('/ai/prioritize-needs', { needIds }),
  getSuggestions: (partialNeed) => apiClient.post('/ai/suggest', { partialNeed })
};

// Geo endpoints
export const geoAPI = {
  geocode: (address, limit) => apiClient.post('/geo/geocode', { address, limit }),
  reverse: (latitude, longitude) => apiClient.post('/geo/reverse', { latitude, longitude }),
  search: (query, limit) => apiClient.post('/geo/search', { query, limit }),
  distance: (lat1, lon1, lat2, lon2) => apiClient.post('/geo/distance', { lat1, lon1, lat2, lon2 }),
  validate: (latitude, longitude) => apiClient.post('/geo/validate', { latitude, longitude }),
  parseLocation: (location) => apiClient.post('/geo/parse-location', { location })
};

// Document endpoints
export const documentAPI = {
  upload: (formData) => apiClient.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getDocuments: (params) => apiClient.get('/documents', { params }),
  getDocument: (id) => apiClient.get(`/documents/${id}`),
  updateDocument: (id, data) => apiClient.put(`/documents/${id}`, data),
  deleteDocument: (id) => apiClient.delete(`/documents/${id}`),
  downloadDocument: (id) => apiClient.get(`/documents/${id}/download`, { responseType: 'blob' }),
  shareDocument: (id, userId) => apiClient.post(`/documents/${id}/share`, { userId }),
  makePublic: (id) => apiClient.post(`/documents/${id}/make-public`),
  processAI: (id) => apiClient.post(`/documents/${id}/process`)
};

export default apiClient;
