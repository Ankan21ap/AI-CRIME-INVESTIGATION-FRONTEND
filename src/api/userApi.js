import axios from "axios";
import { getAuthToken } from "../utils/auth";

const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

const API = axios.create({
  baseURL: `${BASE}/users`,
});

// Attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const signup = (data) => API.post("/signup", data);
export const login = (data) => API.post("/login", data);
export const getMe = () => API.get("/me");

