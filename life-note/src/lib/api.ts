const BASE_URL = 'http://localhost:9090/api';
const AUTH_URL = 'http://localhost:9090/auth';

interface RequestOptions extends RequestInit {
  headers?: Record<string, string>;
}

async function fetchWithAuth(url: string, options: RequestOptions = {}) {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    (headers as any)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorClone = response.clone();
    const errorData = await errorClone.json().catch(() => ({}));
    console.error(`API Error [${response.status}] ${url}:`, errorData);
  }

  if (response.status === 401 || response.status === 403) {
    // Handle unauthorized access (e.g., redirect to login)
    console.error('Unauthorized access');
    // localStorage.removeItem('token'); 
    // window.location.href = '/login'; 
  }

  return response;
}

export const api = {
  get: (url: string) => fetchWithAuth(url, { method: 'GET' }),
  post: (url: string, body: any) => fetchWithAuth(url, { method: 'POST', body: JSON.stringify(body) }),
  put: (url: string, body: any) => fetchWithAuth(url, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (url: string) => fetchWithAuth(url, { method: 'DELETE' }),
  
  auth: {
    login: async (credentials: any) => {
      const response = await fetch(`${AUTH_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      if (response.ok) {
        const data = await response.json();
        if (data.accessToken) {
            localStorage.setItem('token', data.accessToken);
        }
        return data;
      }
      throw new Error('Login failed');
    },
    register: (data: any) => fetch(`${AUTH_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  },
  
  expenses: {
    getAll: () => api.get('/expenses').then(res => res.json()),
    create: (data: any) => api.post('/expenses', data).then(res => res.json()),
    delete: (id: string) => api.delete(`/expenses/${id}`),
  },

  plans: {
    getAll: () => api.get('/plans').then(res => res.json()),
    create: (data: any) => api.post('/plans', data).then(res => res.json()),
    update: (id: string, data: any) => api.put(`/plans/${id}`, data).then(res => res.json()),
    delete: (id: string) => api.delete(`/plans/${id}`),
  }
};
