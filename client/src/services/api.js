/**
 * Unified API Client for TaskFlow
 * Automatically handles JWT Bearer tokens, environment endpoints, and error parsing.
 */

// Normalize API base URL: remove trailing slashes
const rawBase = import.meta.env.VITE_API_URL || '/api';
const API_BASE_URL = rawBase.replace(/\/+$/, '');

class ApiClient {
  constructor() {
    this.token = localStorage.getItem('token') || null;
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  getToken() {
    return this.token || localStorage.getItem('token');
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = this.getToken();

    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };

    const config = {
      ...options,
      headers
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        let errorMessage = 'An unexpected error occurred';
        if (data && data.message) {
          errorMessage = data.message;
        } else if (data && data.errors && data.errors.length) {
          errorMessage = data.errors[0];
        } else if (response.status === 401) {
          errorMessage = 'Session expired. Please log in again.';
        } else if (response.status === 404) {
          errorMessage = 'Resource not found';
        } else if (response.status >= 500) {
          errorMessage = 'Server error. Please verify backend connection.';
        }

        const error = new Error(errorMessage);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (err) {
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        const netErr = new Error('Cannot connect to backend server. Please verify the API URL.');
        netErr.status = 0;
        throw netErr;
      }
      throw err;
    }
  }

  // --- Auth Endpoints ---
  async login(email, password) {
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (res.data && res.data.token) {
      this.setToken(res.data.token);
    }
    return res.data;
  }

  async register(name, email, password) {
    const res = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    return res.data;
  }

  logout() {
    this.setToken(null);
  }

  // --- Task CRUD Endpoints ---
  async getTasks() {
    const res = await this.request('/tasks', { method: 'GET' });
    return res.data ? res.data.tasks : [];
  }

  async getTask(id) {
    const res = await this.request(`/tasks/${id}`, { method: 'GET' });
    return res.data ? res.data.task : null;
  }

  async createTask(taskData) {
    const res = await this.request('/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData)
    });
    return res.data ? res.data.task : null;
  }

  async updateTask(id, updateData) {
    const res = await this.request(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updateData)
    });
    return res.data ? res.data.task : null;
  }

  async deleteTask(id) {
    const res = await this.request(`/tasks/${id}`, {
      method: 'DELETE'
    });
    return res;
  }

  // --- Health Endpoint ---
  async checkHealth() {
    return await this.request('/health', { method: 'GET' });
  }
}

export const api = new ApiClient();
export default api;
