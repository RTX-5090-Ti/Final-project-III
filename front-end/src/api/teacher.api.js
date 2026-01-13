import http from "./axios";

// API giáo viên
export const teacherApi = {
  // Lấy danh sách giáo viên (có phân trang)
  list: (page = 1, limit = 10, q = "") =>
    http.get("/teachers", { params: { page, limit, ...(q ? { q } : {}) } }),

  // Tạo mới giáo viên
  create: (payload) => http.post("/teachers", payload),
};
