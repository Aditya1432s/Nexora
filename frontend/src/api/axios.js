import axios from 'axios';

export const TOKEN_KEY = 'nexora_token';
export const UNAUTHORIZED_EVENT = 'nexora:unauthorized';

// When the dev proxy is on, requests go to the Vite origin and are forwarded.
const baseURL =
  import.meta.env.VITE_DEV_PROXY === 'true' ? '' : import.meta.env.VITE_API_BASE_URL;

export const API_BASE_LABEL = baseURL === '' ? 'the Vite dev proxy' : baseURL;

const api = axios.create({ baseURL, timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // A 401 on a protected call means the token is expired or invalid.
    // Calls flagged skipAuthRedirect (login) handle their own 401.
    if (error.response?.status === 401 && !error.config?.skipAuthRedirect) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    return Promise.reject(error);
  }
);

export default api;
