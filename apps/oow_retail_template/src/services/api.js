import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Auth API Service
 */
export const authAPI = {
  /**
   * Generate OTP for login
   * @param {Object} data - Login data
   * @param {string} data.type - 'phone' or 'email'
   * @param {string} data.email - Email (if type is email)
   * @param {string} data.phone - Phone number (if type is phone)
   * @param {string} data.countryCode - Country code (if type is phone)
   * @param {string} data.storeId - Store ID
   * @param {string} data.domainId - Domain ID
   */
  login: async (data) => {
    const response = await api.post("/auth/login", data);
    return response.data;
  },

  /**
   * Verify OTP and complete login
   * @param {Object} data - Verification data
   * @param {string} data.type - 'phone' or 'email'
   * @param {string} data.identifier - Phone or email
   * @param {string} data.token - OTP token
   * @param {string} data.storeId - Store ID (optional)
   * @param {string} data.domainId - Domain ID (optional)
   */
  verify: async (data) => {
    const response = await api.post("/auth/verify", data);
    return response.data;
  },

  /**
   * Get current authenticated user
   */
  me: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },
};

export default api;
