import axios from 'axios';

const browserHost = window.location.hostname;
const API_BASE_URL = process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === 'development'
    ? (browserHost === 'localhost' || browserHost === '127.0.0.1'
      ? 'http://localhost:3000/api'
      : `http://${browserHost}:3000/api`)
    : 'https://golden-ideas-backend.onrender.com/api');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true // Important for cookies
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.get('/auth/logout'),
  getMe: () => api.get('/auth/me')
};

export const questionAPI = {
  getQuiz: () => api.get('/questions/quiz'),
  getAssignment: () => api.get('/questions/assignment'),
  getAdminQuiz: () => api.get('/questions/quiz/admin'),
  getAdminAssignment: () => api.get('/questions/assignment/admin'),
  createQuiz: (data) => api.post('/questions/quiz', data),
  createAssignment: (data) => api.post('/questions/assignment', data),
  updateQuiz: (id, data) => api.patch(`/questions/quiz/${id}`, data),
  updateAssignment: (id, data) => api.patch(`/questions/assignment/${id}`, data),
  deleteQuiz: (id) => api.delete(`/questions/quiz/${id}`),
  deleteAssignment: (id) => api.delete(`/questions/assignment/${id}`)
};

export const settingsAPI = {
  getQuiz: () => api.get('/settings/quiz'),
  updateQuiz: (durationSeconds) => api.put('/settings/quiz', { durationSeconds })
};

export const submissionAPI = {
  create: (data) => api.post('/submissions', data)
};

export default api;