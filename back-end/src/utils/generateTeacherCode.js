import crypto from "crypto";
import Teacher from "../models/Teacher.js";

// Sinh mã GV dạng số ngẫu nhiên 10 chữ số và không trùng
export async function generateTeacherCode() {
  while (true) {
    const code = crypto.randomInt(1000000000, 10000000000).toString();
    const exists = await Teacher.exists({ code });
    if (!exists) return code;
  }
}
