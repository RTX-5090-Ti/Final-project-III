import axios from "axios";

// Tạo axios instance dùng chung
const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { "Content-Type": "application/json" },
});

export default http;
