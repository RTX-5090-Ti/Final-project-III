import mongoose from "mongoose";

// Model vị trí công tác
const teacherPositionSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true, // code là duy nhất
      trim: true,
      uppercase: true,
    },
    name: { type: String, required: true, trim: true },
    des: { type: String, default: "" }, // seed dùng field "des"
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("TeacherPosition", teacherPositionSchema);
