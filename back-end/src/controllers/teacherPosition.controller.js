import TeacherPosition from "../models/TeacherPosition.js";

// GET /teacher-positions
export async function getAllTeacherPositions(req, res, next) {
  try {
    // Lấy danh sách vị trí công tác
    const items = await TeacherPosition.find({}).sort({ createdAt: -1 }).lean();
    res.json({ data: items });
  } catch (err) {
    next(err);
  }
}

// POST /teacher-positions
export async function createTeacherPosition(req, res, next) {
  try {
    const { code, name, des, isActive } = req.body;

    // Tạo mới vị trí công tác
    const created = await TeacherPosition.create({
      code,
      name,
      des: des || "",
      isActive: typeof isActive === "boolean" ? isActive : true,
    });

    res.status(201).json({ data: created });
  } catch (err) {
    next(err);
  }
}
