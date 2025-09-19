
import axios from 'axios';
import { API_CONFIG, AUTH_CONFIG } from './config';

// Create axios instance with default configuration
const axiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  withCredentials: API_CONFIG.WITH_CREDENTIALS,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Add request interceptor for authentication
axiosInstance.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    
    // If token exists, add it to the request headers
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for handling common responses
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle authentication errors
    if (error.response && error.response.status === 401) {
      // Clear auth data if token is invalid or expired
      localStorage.removeItem(AUTH_CONFIG.TOKEN_KEY);
      localStorage.removeItem(AUTH_CONFIG.USER_KEY);
      
      // Redirect to login page if needed
      if (window.location.pathname !== '/login' && 
          window.location.pathname !== '/register' &&
          !window.location.pathname.includes('/reset-password')) {
        window.location.href = '/login';
      }
    }
    
    // Handle server error responses
    const errorMessage = error.response?.data?.message || 'An unexpected error occurred';
    
    return Promise.reject({
      ...error,
      message: errorMessage
    });
  }
);

export default axiosInstance;
