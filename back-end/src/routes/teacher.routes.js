import express from "express";
import { body } from "express-validator";
import validate from "../middlewares/validate.js";
import {
  getTeachers,
  createTeacher,
} from "../controllers/teacher.controller.js";

const router = express.Router();

// GET /teachers?page=&limit=
router.get("/", getTeachers);

// POST /teachers
router.post(
  "/",
  [
    body("name").notEmpty().withMessage("Thiếu tên"),
    body("email").isEmail().withMessage("Email không hợp lệ"),
    body("teacherPositionsId").optional().isArray(),
    body("degrees").optional().isArray(),
  ],
  validate,
  createTeacher
);

export default router;
