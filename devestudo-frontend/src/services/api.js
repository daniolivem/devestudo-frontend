import axios from 'axios';
import { normalizeApiError } from './errors';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
    timeout: 60000,
});

const MAX_NETWORK_RETRIES = 2;
const NETWORK_RETRY_DELAY = 3000;

api.interceptors.request.use((config) => {
    const token = sessionStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const config = error.config;
        if (!error.response && config && (config.__retryCount || 0) < MAX_NETWORK_RETRIES) {
            config.__retryCount = (config.__retryCount || 0) + 1;
            await new Promise((resolve) => setTimeout(resolve, NETWORK_RETRY_DELAY));
            return api.request(config);
        }

        return Promise.reject(normalizeApiError(error));
    },
);

export default api;
