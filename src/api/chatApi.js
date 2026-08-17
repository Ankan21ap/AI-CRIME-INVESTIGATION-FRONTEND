import axios from "axios";

const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

const API = axios.create({
  baseURL: `${BASE}/chat`,
});

export const sendChatMessage = async (message) => {
  return API.post("/", { message });
};
