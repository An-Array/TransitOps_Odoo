import axios from 'axios';

import { useAuthStore } from '@/features/auth/store';

// Configured instance of Axios
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL, 
  withCredentials: true, 
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export {apiClient};