import axios from 'axios';

const baseURL = typeof window !== 'undefined' ? '/api/v1' : `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/v1`;

export const api = axios.create({
  baseURL,
  withCredentials: true,
});

let accessToken: string | null = null;
export const setAccessToken = (t: string | null) => {
  accessToken = t;
};

api.interceptors.request.use((cfg) => {
  if (accessToken) cfg.headers.Authorization = `Bearer ${accessToken}`;
  const guest = typeof window !== 'undefined' ? window.localStorage.getItem('guestId') : null;
  if (guest) cfg.headers['x-guest-id'] = guest;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  async (err) => {
    const original = err.config;
    const url = original?.url ?? '';
    const isAuthRequest =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/logout');

    if (err.response?.status === 401 && original && !original._retry && !isAuthRequest) {
      original._retry = true;
      try {
        const { data } = await api.post('/auth/refresh');
        setAccessToken(data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        return Promise.reject(err);
      }
    }
    return Promise.reject(err);
  },
);
