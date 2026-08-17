import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:4000",
});

// Analyze FIR location with Gemini AI
export const analyzeFirWithGemini = (firData) => {
  return API.post("/ai/analyze", firData);
};
