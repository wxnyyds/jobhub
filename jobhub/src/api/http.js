import axios from 'axios';
import { apiConfig } from './config';

const http = axios.create({
  baseURL: apiConfig.baseURL,
  timeout: 12000
});

http.interceptors.request.use(
  (config) => {
    const headers = config.headers || {};
    if (!headers.Authorization && typeof window !== 'undefined') {
      const token = localStorage.getItem('jobhub_token');
      if (token) {
        // Prefer user token with Bearer prefix when available
        headers.Authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
      }
    }
    if (!headers.Authorization && apiConfig.defaultAuthHeader) {
      headers.Authorization = apiConfig.defaultAuthHeader;
    }
    config.headers = headers;
    return config;
  },
  (error) => Promise.reject(error)
);

http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      const message = data?.message || error.message || '网络请求异常';
      return Promise.reject(new Error(`[${status}] ${message}`));
    }
    return Promise.reject(error);
  }
);

export default http;

