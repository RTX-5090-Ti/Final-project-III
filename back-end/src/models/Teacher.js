import mongoose from "mongoose";

const degreeSchema = new mongoose.Schema(
  {
    type: { type: String, required: true }, // Bậc/trình độ
    school: { type: String, default: "" },
    major: { type: String, default: "" },
    year: { type: Number, default: null },
    isGraduated: { type: Boolean, default: true },
  },
  { _id: true }
);

// Model Teacher: nối user + vị trí công tác + học vấn
const teacherSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, index: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // 1 user chỉ có 1 teacher
    },
    teacherPositionsId: [
      { type: mongoose.Schema.Types.ObjectId, ref: "TeacherPosition" },
    ],
    degrees: [degreeSchema],
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Teacher", teacherSchema);
