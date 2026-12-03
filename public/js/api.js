/* ================================================================
   ROLLSPOINT — CLIENT API LAYER
   Production HTTP client talking directly to the Node.js / Express API.
   Handles public queries, order submission, reviews moderation,
   and authenticated admin operations.
   ================================================================ */

const Api = {
  baseUrl: '/api',

  // -------------------------------------------------------------
  // Token & Auth State
  // -------------------------------------------------------------
  getToken() {
    return localStorage.getItem('rp_admin_token');
  },
  setToken(token) {
    if (token) localStorage.setItem('rp_admin_token', token);
    else localStorage.removeItem('rp_admin_token');
  },
  getAdminUser() {
    try {
      return JSON.parse(localStorage.getItem('rp_admin_user') || 'null');
    } catch (e) {
      return null;
    }
  },
  setAdminUser(user) {
    if (user) localStorage.setItem('rp_admin_user', JSON.stringify(user));
    else localStorage.removeItem('rp_admin_user');
  },
  logout() {
    this.setToken(null);
    this.setAdminUser(null);
  },

  // -------------------------------------------------------------
  // Client-Side Memory + LocalStorage SWR Cache & Deduplication
  // -------------------------------------------------------------
  _memCache: new Map(),
  _inflight: new Map(),

  getCached(key, maxAgeMs = 300000) {
    const mem = this._memCache.get(key);
    if (mem && Date.now() - mem.ts < maxAgeMs) return mem.data;
    try {
      const raw = localStorage.getItem(`rp_cache_${key}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Date.now() - parsed.ts < maxAgeMs) {
        this._memCache.set(key, parsed);
        return parsed.data;
      }
    } catch (e) {}
    return null;
  },

  setCached(key, data) {
    const entry = { ts: Date.now(), data };
    this._memCache.set(key, entry);
    try {
      localStorage.setItem(`rp_cache_${key}`, JSON.stringify(entry));
    } catch (e) {}
  },

  clearPublicCache() {
    this._memCache.clear();
    try {
      Object.keys(localStorage).forEach(k => {
        if (k.startsWith('rp_cache_')) localStorage.removeItem(k);
      });
    } catch (e) {}
  },

  // -------------------------------------------------------------
  // Internal Fetch Wrapper
  // -------------------------------------------------------------
  async request(endpoint, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const url = `${this.baseUrl}${endpoint}`;
    const headers = options.headers || {};

    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Deduplicate concurrent identical GET requests
    if (method === 'GET' && !endpoint.includes('admin') && this._inflight.has(endpoint)) {
      return this._inflight.get(endpoint);
    }

    const execFetch = (async () => {
      try {
        const res = await fetch(url, { ...options, headers });
        const data = await res.json().catch(() => ({ ok: false, error: 'Malformed server response' }));

        if (!res.ok) {
          if (res.status === 401 && endpoint.includes('admin')) {
            this.logout();
          }
          throw new Error(data.error || `HTTP error ${res.status}`);
        }

        // Invalidate public cache on any admin or review write
        if (method !== 'GET' && !endpoint.startsWith('/orders')) {
          this.clearPublicCache();
        }
        return data;
      } catch (err) {
        console.error(`API Error [${endpoint}]:`, err.message);
        throw err;
      } finally {
        if (method === 'GET') this._inflight.delete(endpoint);
      }
    })();

    if (method === 'GET' && !endpoint.includes('admin')) {
      this._inflight.set(endpoint, execFetch);
    }
    return execFetch;
  },

  // -------------------------------------------------------------
  // Public Catalog & Settings (with SWR Cache)
  // -------------------------------------------------------------
  async getSettings(forceRefresh = false) {
    if (!forceRefresh) {
      const mem = this._memCache.get('settings');
      if (mem && Date.now() - mem.ts < 60000) return mem.data;
    }
    const res = await this.request('/settings');
    if (res.settings) this.setCached('settings', res.settings);
    return res.settings;
  },

  async getCategories(forceRefresh = false) {
    if (!forceRefresh) {
      const mem = this._memCache.get('categories');
      if (mem && Date.now() - mem.ts < 60000) return mem.data;
    }
    const res = await this.request('/products/categories');
    const cats = res.categories || [];
    this.setCached('categories', cats);
    return cats;
  },

  async getProducts(opts = {}) {
    const params = new URLSearchParams();
    if (opts.category) params.append('category', opts.category);
    if (opts.q) params.append('q', opts.q);
    if (opts.inStockOnly) params.append('inStockOnly', 'true');
    if (opts.featuredOnly) params.append('featuredOnly', 'true');
    if (opts.sort) params.append('sort', opts.sort);
    if (opts.limit) params.append('limit', opts.limit);

    const queryStr = params.toString() ? `?${params.toString()}` : '';
    const cacheKey = `products${queryStr}`;
    if (!opts.forceRefresh && !opts.q) {
      const mem = this._memCache.get(cacheKey);
      if (mem && Date.now() - mem.ts < 45000) return mem.data;
    }
    const res = await this.request(`/products${queryStr}`);
    const products = res.products || [];
    if (!opts.q) this.setCached(cacheKey, products);
    return products;
  },

  async getProduct(slug) {
    const cacheKey = `product_${slug}`;
    const mem = this._memCache.get(cacheKey);
    if (mem && Date.now() - mem.ts < 45000) return mem.data;
    const res = await this.request(`/products/${encodeURIComponent(slug)}`);
    if (res.product) this.setCached(cacheKey, res.product);
    return res.product;
  },

  prefetchProduct(slug) {
    if (!slug) return;
    const cacheKey = `product_${slug}`;
    if (this._memCache.get(cacheKey) || this._inflight.has(`/products/${encodeURIComponent(slug)}`)) return;
    this.getProduct(slug).catch(() => {});
  },

  async getProductById(id) {
    const res = await this.request(`/products/id/${encodeURIComponent(id)}`);
    return res.product;
  },

  async searchProducts(q, limit = 5) {
    return this.getProducts({ q, limit });
  },

  // -------------------------------------------------------------
  // Customer Order & Review Submissions
  // -------------------------------------------------------------
  async submitOrder(orderData) {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  },

  async submitReview(slug, reviewData) {
    return this.request('/reviews', {
      method: 'POST',
      body: JSON.stringify({ slug, ...reviewData })
    });
  },

  // -------------------------------------------------------------
  // Admin Authentication & Profile
  // -------------------------------------------------------------
  async adminLogin(email, password) {
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (res.token) {
      this.setToken(res.token);
      this.setAdminUser(res.admin);
    }
    return res;
  },

  async adminGetMe() {
    return this.request('/auth/me');
  },

  async adminUpdateProfile(profileData) {
    const res = await this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
    if (res.token) {
      this.setToken(res.token);
      this.setAdminUser(res.admin);
    }
    return res;
  },

  async adminChangePassword(currentPassword, newPassword) {
    return this.request('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword })
    });
  },

  async adminGetStats() {
    return this.request('/auth/stats');
  },

  // -------------------------------------------------------------
  // Admin Categories CRUD
  // -------------------------------------------------------------
  async adminCreateCategory(categoryData) {
    return this.request('/products/categories', {
      method: 'POST',
      body: JSON.stringify(categoryData)
    });
  },

  async adminUpdateCategory(slug, categoryData) {
    return this.request(`/products/categories/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      body: JSON.stringify(categoryData)
    });
  },

  async adminDeleteCategory(slug, options = {}) {
    return this.request(`/products/categories/${encodeURIComponent(slug)}`, {
      method: 'DELETE',
      body: JSON.stringify(options)
    });
  },

  // -------------------------------------------------------------
  // Admin Products CRUD
  // -------------------------------------------------------------
  async adminGetProducts(opts = {}) {
    const params = new URLSearchParams();
    if (opts.category) params.append('category', opts.category);
    if (opts.search) params.append('search', opts.search);
    const queryStr = params.toString() ? `?${params.toString()}` : '';
    return this.request(`/products/admin/all${queryStr}`);
  },

  async adminCreateProduct(productData) {
    return this.request('/products', {
      method: 'POST',
      body: JSON.stringify(productData)
    });
  },

  async adminUpdateProduct(id, productData) {
    return this.request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData)
    });
  },

  async adminDeleteProduct(id) {
    return this.request(`/products/${id}`, {
      method: 'DELETE'
    });
  },

  async adminTogglePublish(id) {
    return this.request(`/products/${id}/publish`, {
      method: 'PATCH'
    });
  },

  async adminUpdateStock(id, stock) {
    return this.request(`/products/${id}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ stock })
    });
  },

  // -------------------------------------------------------------
  // Admin Orders Management
  // -------------------------------------------------------------
  async adminGetOrders(opts = {}) {
    const params = new URLSearchParams();
    if (opts.status) params.append('status', opts.status);
    if (opts.search) params.append('search', opts.search);
    if (opts.page) params.append('page', opts.page);
    if (opts.limit) params.append('limit', opts.limit);
    const queryStr = params.toString() ? `?${params.toString()}` : '';
    return this.request(`/orders${queryStr}`);
  },

  async adminGetOrder(id) {
    return this.request(`/orders/${id}`);
  },

  async adminUpdateOrderStatus(id, status) {
    return this.request(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  },

  async adminDeleteOrder(id) {
    return this.request(`/orders/${id}`, {
      method: 'DELETE'
    });
  },

  // -------------------------------------------------------------
  // Admin Reviews Moderation
  // -------------------------------------------------------------
  async adminGetReviews(opts = {}) {
    const params = new URLSearchParams();
    if (opts.status) params.append('status', opts.status);
    if (opts.search) params.append('search', opts.search);
    const queryStr = params.toString() ? `?${params.toString()}` : '';
    return this.request(`/reviews/admin/all${queryStr}`);
  },

  async adminUpdateReviewStatus(id, status) {
    return this.request(`/reviews/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  },

  async adminDeleteReview(id) {
    return this.request(`/reviews/${id}`, {
      method: 'DELETE'
    });
  },

  // -------------------------------------------------------------
  // Admin Website Settings & Theme
  // -------------------------------------------------------------
  async adminUpdateSettings(settingsData) {
    return this.request('/settings', {
      method: 'PUT',
      body: JSON.stringify(settingsData)
    });
  },

  // -------------------------------------------------------------
  // Admin Image Upload
  // -------------------------------------------------------------
  async adminUploadImage(file) {
    const formData = new FormData();
    formData.append('image', file);
    return this.request('/upload', {
      method: 'POST',
      body: formData
    });
  },

  async adminUploadMultipleImages(files) {
    const formData = new FormData();
    for (const file of files) {
      formData.append('images', file);
    }
    return this.request('/upload/multiple', {
      method: 'POST',
      body: formData
    });
  }
};
