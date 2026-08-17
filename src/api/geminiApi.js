import axios from "axios";

const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

const API = axios.create({
  baseURL: BASE,
});

// Analyze FIR location with Gemini AI
export const analyzeFirWithGemini = (firData) => {
  return API.post("/ai/analyze", firData);
};
