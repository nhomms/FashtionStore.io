import axios from 'axios';

// backend is running on port 8000
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // For handling authentication cookies
});

// FIXED: Request interceptor for auth tokens
api.interceptors.request.use(
  (config) => {
    // Don't add token to login requests - FIXED ENDPOINTS
    if (config.url === '/api/auth/login/' || config.url === '/api/auth/token/refresh/') {
      return config;
    }

    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Optional: Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access (e.g., redirect to login)
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ================= STOREFRONT API =================
export const storefrontAPI = {
  products: {
    getAll: async (params = {}) => {
      const response = await api.get('/products/', { params });
      return response.data;
    },

    getOne: async (id) => {
      const response = await api.get(`/products/${id}/`);
      return response.data;
    },

    featured: async () => {
      const response = await api.get('/products/featured/');
      return response.data;
    },

    new: async () => {
      const response = await api.get('/products/new/');
      return response.data;
    },

    search: async (query) => {
      const response = await api.get('/products/search/', { params: { q: query } });
      return response.data;
    }
  },

  categories: {
    getAll: async () => {
      const response = await api.get('/categories/');
      return response.data;
    },

    getProducts: async (categoryId) => {
      const response = await api.get(`/categories/${categoryId}/products/`);
      return response.data;
    }
  },

  cart: {
    get: async () => {
      const response = await api.get('/api/cart/');
      return response.data;
    },

    addItem: async (productData) => {
      const response = await api.post('/api/cart/add_item/', productData);
      return response.data;
    },

    removeItem: async (itemId) => {
      const response = await api.post('/api/cart/remove_item/', { item_id: itemId });
      return response.data;
    }
  }
};

// ================= ADMIN API =================
export const adminAPI = {
  // --- ADDED: AUTHENTICATION ENDPOINTS ---
  auth: {
    login: async (credentials) => {
      const response = await api.post('/api/auth/login/', credentials);
      return response.data;
    },

    logout: async () => {
      const response = await api.post('/api/auth/logout/');
      return response.data;
    },

    getProfile: async () => {
      const response = await api.get('/api/auth/profile/');
      return response.data;
    },

    refreshToken: async (refreshToken) => {
      const response = await api.post('/api/auth/token/refresh/', { refresh: refreshToken });
      return response.data;
    }
  },

  // Products (your existing code)
  products: {
    getAll: async (params = {}) => {
      const response = await api.get('/api/admin/products/', { params });
      return response.data;
    },

    getOne: async (id) => {
      const response = await api.get(`/api/admin/products/${id}/`);
      return response.data;
    },

    create: async (productData) => {
      const formData = new FormData();
      Object.keys(productData).forEach(key => {
        if (productData[key] !== null && productData[key] !== undefined) {
          formData.append(key, productData[key]);
        }
      });

      const response = await api.post('/api/admin/products/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    },

    update: async (id, productData) => {
      const formData = new FormData();
      Object.keys(productData).forEach(key => {
        if (productData[key] !== null && productData[key] !== undefined) {
          formData.append(key, productData[key]);
        }
      });

      const response = await api.put(`/api/admin/products/${id}/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    },

    delete: async (id) => {
      const response = await api.delete(`/api/admin/products/${id}/`);
      return response.data;
    },

    bulkDelete: async (ids) => {
      const response = await api.post('/api/admin/products/bulk_delete/', { ids });
      return response.data;
    },

    toggleActive: async (id) => {
      const response = await api.post(`/api/admin/products/${id}/toggle_active/`);
      return response.data;
    },

    getStatistics: async () => {
      const response = await api.get('/api/admin/products/statistics/');
      return response.data;
    },
  },

  // Orders
  orders: {
    getAll: async (params = {}) => {
      const response = await api.get('/api/admin/orders/', { params });
      return response.data;
    },

    getOne: async (id) => {
      const response = await api.get(`/api/admin/orders/${id}/`);
      return response.data;
    },

    updateStatus: async (id, status) => {
      const response = await api.post(`/api/admin/orders/${id}/update_status/`, { status });
      return response.data;
    },

    getStatistics: async () => {
      const response = await api.get('/api/admin/orders/statistics/');
      return response.data;
    },

    getDashboardData: async () => {
      const response = await api.get('/api/admin/orders/dashboard_data/');
      return response.data;
    },
  },

  // Users/Customers
  users: {
    getAll: async (params = {}) => {
      const response = await api.get('/api/admin/users/', { params });
      return response.data;
    },

    getOne: async (id) => {
      const response = await api.get(`/api/admin/users/${id}/`);
      return response.data;
    },

    toggleActive: async (id) => {
      const response = await api.post(`/api/admin/users/${id}/toggle_active/`);
      return response.data;
    },

    getStatistics: async () => {
      const response = await api.get('/api/admin/users/statistics/');
      return response.data;
    },
  },
};

// EXPLICITLY EXPORT 'api' to support named imports used in your pages
export { api };

// You can keep the default export as 'api' or change it back to 'adminAPI'
// depending on the primary way you want to use this file.
export default api;