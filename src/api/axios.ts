// src/api/axios.ts
import axios, { 
  type AxiosInstance, 
  type InternalAxiosRequestConfig, 
  type AxiosResponse, 
  type AxiosError} from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string) ?? '/api';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Accept': 'application/json'
  },
  timeout: 100000,
});

// Request interceptor
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token =
    localStorage.getItem('authToken') ??
    localStorage.getItem('token') ??
    localStorage.getItem('accessToken');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
     // Set Content-Type for JSON requests only:
    if (config.data && !(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    } else {
      // Let browser set the Content-Type for FormData (multipart)
      delete config.headers['Content-Type'];
    }
  }
  return config;
});

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    // Handle errors according to backend's error format
    if (error.response) {
      const backendError = error.response.data as {
        message?: string;
        errors?: Record<string, string[]>;
      };
      console.error('Backend error:', backendError);
    }
    return Promise.reject(error);
  }
);
export default api;
