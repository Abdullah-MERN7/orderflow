import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4001/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("orderflow_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("orderflow_user");
      localStorage.removeItem("orderflow_token");
      localStorage.removeItem("orderflow_refresh_token");
      window.dispatchEvent(new CustomEvent("orderflow:unauthorized"));
    }
    return Promise.reject(error);
  },
);

export default api;
