import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('cwsms_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cwsms_token');
      localStorage.removeItem('cwsms_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const login = (data) => api.post('/auth/login', data);
export const getMe  = ()     => api.get('/auth/me');

// Cars
export const getCars   = ()     => api.get('/cars');
export const createCar = (data) => api.post('/cars', data);

// Packages
export const getPackages   = ()     => api.get('/packages');
export const createPackage = (data) => api.post('/packages', data);

// Service Records
export const getServiceRecords   = ()          => api.get('/service-packages');
export const getServiceRecord    = (id)        => api.get(`/service-packages/${id}`);
export const createServiceRecord = (data)      => api.post('/service-packages', data);
export const updateServiceRecord = (id, data)  => api.put(`/service-packages/${id}`, data);
export const deleteServiceRecord = (id)        => api.delete(`/service-packages/${id}`);

// Payments
export const getPayments   = ()     => api.get('/payments');
export const createPayment = (data) => api.post('/payments', data);

// Reports
export const getDailyReport = (date) => api.get('/reports/daily', { params: { date } });
export const getBill        = (id)   => api.get(`/reports/bill/${id}`);

// Dashboard
export const getDashboardStats = () => api.get('/dashboard/stats');

export default api;
