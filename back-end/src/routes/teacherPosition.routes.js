import express from "express";
import { body } from "express-validator";
import validate from "../middlewares/validate.js";
import {
  getAllTeacherPositions,
  createTeacherPosition,
} from "../controllers/teacherPosition.controller.js";

const router = express.Router();

// GET /teacher-positions
router.get("/", getAllTeacherPositions);

// POST /teacher-positions
router.post(
  "/",
  [
    body("code").notEmpty().withMessage("Thiếu code"),
    body("name").notEmpty().withMessage("Thiếu tên vị trí"),
  ],
  validate,
  createTeacherPosition
);

export default router;
