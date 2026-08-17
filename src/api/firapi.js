import axios from "axios";
import { getAuthToken } from "../utils/auth";

const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

const API = axios.create({
  baseURL: `${BASE}/api/fir`,
});

// Attach JWT token to every FIR request automatically
API.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Create FIR with evidence upload (Let the browser set Content-Type for multipart)
export const createFir = (firData) => API.post("/create", firData);

// Get all FIRs (Protected)
export const getFirs = () => API.get("/");

// Get all FIRs (Public, for homepage map)
export const getPublicFirs = () => API.get("/public");

// Get FIR by ID
export const getFirById = (id) => API.get(`/${id}`);

// Update FIR
export const updateFir = (id, data) => API.put(`/${id}`, data);

// Delete FIR
export const deleteFir = (id) => API.delete(`/${id}`);

