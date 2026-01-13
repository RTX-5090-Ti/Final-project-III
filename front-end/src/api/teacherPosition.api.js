import http from "./axios";

// API vị trí công tác
export const teacherPositionApi = {
  // Lấy danh sách vị trí
  list: () => http.get("/teacher-positions"),

  // Tạo mới vị trí
  create: (payload) => http.post("/teacher-positions", payload),
};
