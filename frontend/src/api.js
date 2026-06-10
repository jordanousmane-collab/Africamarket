const BASE_URL = 'http://localhost:5000/api';

async function request(path, options = {}) {
  const headers = options.headers || {};
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Erreur API');
  }

  return response.json();
}

export const login = (email, password) =>
  request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

export const register = (payload) =>
  request('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

export const fetchMe = (token) => request('/auth/me', { token });
export const fetchHealth = () => request('/health');
export const fetchCategories = () => request('/categories');
export const fetchProducts = (page = 1, limit = 12) => request(`/products?page=${page}&limit=${limit}`);
export const getProductById = (id) => request(`/products/${id}`);
