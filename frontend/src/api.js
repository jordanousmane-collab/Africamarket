const BASE_URL = 'http://localhost:5000/api';

async function request(path) {
  const response = await fetch(`${BASE_URL}${path}`);
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Erreur API');
  }
  return response.json();
}

export const fetchHealth = () => request('/health');
export const fetchCategories = () => request('/categories');
export const fetchProducts = (page = 1, limit = 12) => request(`/products?page=${page}&limit=${limit}`);
