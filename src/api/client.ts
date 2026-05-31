import axios from 'axios';
import { API_URL } from '../config';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

// The auth store sets the token here after login / on app boot.
let authToken: string | null = null;
export function setAuthToken(token: string | null) {
  authToken = token;
}

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

// Normalize server error messages so screens can show err.message directly.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const msg =
      error?.response?.data?.error ||
      error?.message ||
      'Network error — is the server running?';
    return Promise.reject(new Error(msg));
  }
);
