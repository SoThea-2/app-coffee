import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bb_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    let message =
      error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.';

    if (status === 405 && !import.meta.env.VITE_API_URL) {
      message =
        'Backend API URL is not configured. Deploy coffee-shop/backend and set VITE_API_URL in Vercel Environment Variables.';
    }

    return Promise.reject(new Error(message));
  }
);

export const resolveImageUrl = (path) => {
  if (!path) return '/images/caramel-latte.jpg';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  if (path.startsWith('/uploads/')) {
    const envApi = import.meta.env.VITE_API_URL;
    if (envApi && envApi.startsWith('http')) {
      return `${envApi.replace(/\/api\/?$/, '')}${path}`;
    }
    return path;
  }
  return path;
};

export const formatCurrency = (value) => `$${Number(value || 0).toFixed(2)}`;

export const formatDate = (dateValue, includeTime = true) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  const options = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  };
  return date.toLocaleDateString('en-US', options);
};

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready',
  'Completed',
  'Cancelled',
];

export default api;
