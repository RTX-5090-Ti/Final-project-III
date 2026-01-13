import Teacher from "../models/Teacher.js";
import User from "../models/User.js";
import TeacherPosition from "../models/TeacherPosition.js";
import { generateTeacherCode } from "../utils/generateTeacherCode.js";
import { pickHighestDegree } from "../utils/pickHighestDegree.js";

// GET /teachers?page=&limit=
export async function getTeachers(req, res, next) {
  try {
    const page = Math.max(parseInt(req.query.page || "1", 10), 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit || "10", 10), 1),
      100
    );
    const skip = (page - 1) * limit;

    const qRaw = (req.query.q || "").toString().trim();
    const hasQ = qRaw.length > 0;
    const regex = hasQ
      ? new RegExp(qRaw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
      : null;

    // Dùng aggregate để search được theo user + positions + degrees
    const pipeline = [
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "teacherpositions",
          localField: "teacherPositionsId",
          foreignField: "_id",
          as: "positions",
        },
      },
    ];

    if (hasQ) {
      pipeline.push({
        $match: {
          $or: [
            { code: regex },
            { "user.name": regex },
            { "user.email": regex },
            { "user.phoneNumber": regex },
            { "user.address": regex },
            { "user.identificationCardNumber": regex },
            { "positions.name": regex },
            { "positions.code": regex },
            { "degrees.type": regex },
            { "degrees.major": regex },
            { "degrees.school": regex },
          ],
        },
      });
    }

    pipeline.push({ $sort: { createdAt: -1 } });

    pipeline.push({
      $facet: {
        data: [{ $skip: skip }, { $limit: limit }],
        total: [{ $count: "count" }],
      },
    });

    const agg = await Teacher.aggregate(pipeline);
    const dataRaw = agg?.[0]?.data || [];
    const totalItems = agg?.[0]?.total?.[0]?.count || 0;

    // Chuẩn hoá response giống frontend đang dùng
    const data = dataRaw.map((t) => {
      const u = t.user || null;
      const highest = pickHighestDegree(t.degrees || []);
      return {
        id: t._id,
        code: t.code,
        isActive: !!t.isActive,
        startDate: t.startDate,
        endDate: t.endDate,
        user: u
          ? {
              id: u._id,
              name: u.name,
              email: u.email,
              phoneNumber: u.phoneNumber,
              address: u.address,
              identificationCardNumber: u.identificationCardNumber,
              dob: u.dob,
              avatar: u.avatar,
            }
          : null,
        teacherPositions: Array.isArray(t.positions)
          ? t.positions.map((p) => ({ id: p._id, code: p.code, name: p.name }))
          : [],
        degrees: t.degrees || [],
        highestDegree: highest,
      };
    });

    res.json({
      data,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
      },
    });
  } catch (err) {
    next(err);
  }
}

// POST /teachers
export async function createTeacher(req, res, next) {
  let createdUser = null;

  try {
    const {
      // user fields
      name,
      email,
      phoneNumber,
      address,
      identificationCardNumber,
      dob,

      // teacher fields
      teacherPositionsId = [],
      degrees = [],
    } = req.body;

    // 1) Check email unique
    const existsEmail = await User.findOne({
      email: email.toLowerCase(),
    }).lean();
    if (existsEmail) {
      return res.status(409).json({ message: "Email đã tồn tại" });
    }

    // 2) Validate teacherPositionsId (nếu có)
    if (Array.isArray(teacherPositionsId) && teacherPositionsId.length) {
      const cnt = await TeacherPosition.countDocuments({
        _id: { $in: teacherPositionsId },
      });

      if (cnt !== teacherPositionsId.length) {
        return res
          .status(400)
          .json({ message: "Vị trí công tác không hợp lệ" });
      }
    }

    // 3) Tạo user
    createdUser = await User.create({
      name,
      email,
      phoneNumber: phoneNumber || "",
      address: address || "",
      identificationCardNumber: identificationCardNumber || "",
      dob: dob || null,
      role: "TEACHER",
    });

    // 4) Sinh code teacher không trùng + tạo teacher
    let teacher = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = await generateTeacherCode();
      try {
        teacher = await Teacher.create({
          code,
          userId: createdUser._id,
          teacherPositionsId: Array.isArray(teacherPositionsId)
            ? teacherPositionsId
            : [],
          degrees: Array.isArray(degrees) ? degrees : [],
          isActive: true,
        });
        break;
      } catch (err) {
        // Nếu trùng code thì thử lại
        if (
          err &&
          err.code === 11000 &&
          err.keyPattern &&
          err.keyPattern.code
        ) {
          continue;
        }
        throw err;
      }
    }

    if (!teacher) {
      return res
        .status(500)
        .json({ message: "Không thể sinh mã GV (thử lại)" });
    }

    // 5) Trả về teacher đã populate giống GET /teachers
    const full = await Teacher.findById(teacher._id)
      .populate({
        path: "userId",
        select:
          "name email phoneNumber address identificationCardNumber dob avatar",
      })
      .populate({
        path: "teacherPositionsId",
        select: "code name",
      })
      .lean();

    const highest = pickHighestDegree(full.degrees || []);

    res.status(201).json({
      data: {
        id: full._id,
        code: full.code,
        isActive: !!full.isActive,
        startDate: full.startDate,
        endDate: full.endDate,
        user: full.userId
          ? {
              id: full.userId._id,
              name: full.userId.name,
              email: full.userId.email,
              phoneNumber: full.userId.phoneNumber,
              address: full.userId.address,
              identificationCardNumber: full.userId.identificationCardNumber,
              dob: full.userId.dob,
              avatar: full.userId.avatar,
            }
          : null,
        teacherPositions: (full.teacherPositionsId || []).map((p) => ({
          id: p._id,
          code: p.code,
          name: p.name,
        })),
        degrees: full.degrees || [],
        highestDegree: highest,
      },
    });
  } catch (err) {
    // Nếu đã tạo user nhưng tạo teacher fail thì rollback user
    if (createdUser) {
      await User.deleteOne({ _id: createdUser._id });
    }
    next(err);
  }
}
