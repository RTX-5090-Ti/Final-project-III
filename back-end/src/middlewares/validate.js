import { validationResult } from "express-validator";

// Gom lỗi validate (express-validator)
export default function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Dữ liệu không hợp lệ",
      errors: errors.array(),
    });
  }
  next();
}
