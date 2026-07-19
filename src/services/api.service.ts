import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  // AI calls can take a while (adaptive thinking + generation).
  timeout: 120000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;
    const normalizedError = {
      message: data?.error || data?.message || error.message || 'An unexpected error occurred',
      code: data?.code || 'generic',
      status: error.response?.status || 500,
    };
    return Promise.reject(normalizedError);
  }
);

export { apiClient };
