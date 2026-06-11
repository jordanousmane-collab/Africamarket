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

  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.message || data?.error || text || 'Erreur API';
    throw new Error(message);
  }

  return data;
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

export const fetchProductReviews = (productId) => request(`/reviews/product/${productId}`);
export const submitReview = (token, productId, orderId, rating, comment) =>
  request('/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    token,
    body: JSON.stringify({ product_id: productId, order_id: orderId, rating, comment }),
  });

export const createOrder = (token, items, delivery_address, delivery_city, delivery_phone, payment_method, notes) =>
  request('/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    token,
    body: JSON.stringify({ items, delivery_address, delivery_city, delivery_phone, payment_method, notes }),
  });

export const fetchMyOrders = (token, page = 1, limit = 10) =>
  request(`/orders/mine?page=${page}&limit=${limit}`, { token });

export const getOrder = (token, id) =>
  request(`/orders/${id}`, { token });
