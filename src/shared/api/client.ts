/// <reference types="vite/client" />
import axios from 'axios';


export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_HOST || 'http://localhost:8080/api',
  headers: {
    "ngrok-skip-browser-warning": "true",
     "Accept": "application/json"
  },
});

// Interceptors can be added here
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle global errors, e.g., session expiration
    return Promise.reject(error);
  }
);
