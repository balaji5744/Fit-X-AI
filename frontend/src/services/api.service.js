const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const apiService = {
  async fetchApi(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token =
      localStorage.getItem('fitai_token') ||
      localStorage.getItem('accessToken') ||
      sessionStorage.getItem('fitai_token') ||
      sessionStorage.getItem('accessToken');
    
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    };

    try {
      const response = await fetch(url, { ...options, headers });
      
      let data = {};
      const text = await response.text();
      if (text) {
        try {
          data = JSON.parse(text);
        } catch (e) {
          data = { message: text };
        }
      }

      if (!response.ok) {
        throw new Error(data.message || `HTTP Error ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API Fetch Error [${endpoint}]:`, error.message);
      throw error;
    }
  },

  async getHealth() {
    return this.fetchApi('/health');
  }
};

export default apiService;
