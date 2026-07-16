import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const accessToken = localStorage.getItem('accessToken');
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Auto-refresh token on 401
    if (
      error.response?.status === 401 && 
      !originalRequest._retry && 
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');

        const response = await axios.post(`${API_BASE_URL}/api/v1/auth/refresh`, { refreshToken });
        const newAccessToken = response.data.data.accessToken;
        const newRefreshToken = response.data.data.refreshToken;

        localStorage.setItem('accessToken', newAccessToken);
        if (newRefreshToken) {
          localStorage.setItem('refreshToken', newRefreshToken);
        }

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          window.location.href = '/login?expired=true';
        }
        return Promise.reject(error);
      }
    }

    // Normalize all error responses to have a clean string message
    if (error.response?.data) {
      const rawMessage = error.response.data.message;

      if (error.response.status >= 500) {
        // Never expose server internals
        error.response.data.message = 'Terjadi kesalahan pada sistem. Silakan coba beberapa saat lagi.';
      } else if (Array.isArray(rawMessage)) {
        // class-validator returns array of messages; take the first one
        error.response.data.message = rawMessage[0] || 'Terjadi kesalahan. Periksa kembali input Anda.';
      }
      // 4xx messages from backend (e.g. "Stok habis") are already human-friendly, pass them through
    } else if (!error.response) {
      // Network error (no response received at all)
      error.message = 'Gagal terhubung ke server. Pastikan koneksi internet Anda stabil.';
    }

    return Promise.reject(error);
  }
);

/**
 * Centralized helper to extract a human-friendly error message from any thrown error.
 * Use this in every catch block instead of inline casting.
 *
 * @param error - The caught error object
 * @param fallback - Fallback message if no API message is found
 */
export function getErrorMessage(error: unknown, fallback = 'Terjadi kesalahan. Silakan coba lagi.'): string {
  if (error && typeof error === 'object') {
    const axiosError = error as { response?: { data?: { message?: string | string[] } }; message?: string };

    const apiMessage = axiosError.response?.data?.message;
    if (apiMessage) {
      if (Array.isArray(apiMessage)) return apiMessage[0] || fallback;
      if (typeof apiMessage === 'string') return apiMessage;
    }

    // Sanitized network error set by interceptor above
    if (axiosError.message && !axiosError.message.toLowerCase().startsWith('request failed')) {
      return axiosError.message;
    }
  }
  return fallback;
}
