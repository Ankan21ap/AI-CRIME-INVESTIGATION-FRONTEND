import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:4000/chat",
});

export const sendChatMessage = async (message) => {
  return API.post("/", { message });
};
