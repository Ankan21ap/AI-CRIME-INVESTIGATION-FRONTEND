import axios from "axios";
import { getAuthToken } from "../utils/auth";

const API = axios.create({
  baseURL: "http://localhost:4000/api/report",
});

// Attach JWT token to every report request automatically
API.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Generate AI summary for a FIR
export const summarizeFir = (firId) => API.post("/summarize", { firId });

// Get all generated summaries
export const getAllReports = () => API.get("/");

// Get a single summary by ID
export const getReportById = (id) => API.get(`/${id}`);

// Delete a summary
export const deleteReport = (id) => API.delete(`/${id}`);
