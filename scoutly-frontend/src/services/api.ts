import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/authStore';

// Use relative path if VITE_API_URL starts with /, otherwise use full URL
const getApiBaseURL = () => {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
  // If it's a relative path (starts with /), use it as-is
  // Otherwise, treat it as a full URL
  return apiUrl.startsWith('/') ? apiUrl : apiUrl;
};

const api = axios.create({
  baseURL: getApiBaseURL(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Log API configuration in development
if (import.meta.env.DEV) {
  console.log('API Configuration:', {
    baseURL: api.defaults.baseURL,
    VITE_API_URL: import.meta.env.VITE_API_URL,
  });
}

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // Log network errors for debugging
    if (!error.response && error.request) {
      console.error('Network error - No response from server:', {
        url: originalRequest?.url,
        baseURL: api.defaults.baseURL,
        message: error.message,
      });
    }

    // Handle 401 - Unauthorized (token expired)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Try to refresh token
        const { token } = useAuthStore.getState();
        const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
        const refreshURL = baseURL.endsWith('/api') 
          ? `${baseURL.replace(/\/api$/, '')}/auth/refresh`
          : `${baseURL}/auth/refresh`;
        const response = await axios.post(
          refreshURL,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        // Refresh endpoint returns { accessToken, refreshToken } directly
        const newToken = response.data.accessToken || response.data.tokens?.accessToken || response.data.token;
        const user = useAuthStore.getState().user; // Keep existing user
        if (user && newToken) {
          useAuthStore.getState().login(user, newToken);
        } else {
          throw new Error('Invalid refresh response');
        }

        // Retry original request with new token
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        }
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, logout user
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// Helper function for handling API errors
export const handleApiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      return error.response.data?.message || 'An error occurred';
    } else if (error.request) {
      return 'No response from server. Please check your connection.';
    }
  }
  return 'An unexpected error occurred';
};

