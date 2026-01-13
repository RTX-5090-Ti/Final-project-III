import mongoose from "mongoose";

// Model User: lưu thông tin cá nhân (email unique nằm ở đây)
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true, // email là duy nhất
      lowercase: true,
      trim: true,
    },
    phoneNumber: { type: String, default: "" },
    address: { type: String, default: "" },
    identificationCardNumber: { type: String, default: "" },
    dob: { type: Date, default: null },
    avatar: { type: String, default: "" }, // Avatar chưa làm upload
    role: { type: String, default: "TEACHER" },

    // Seed có sẵn các field này
    isDeleted: { type: Boolean, default: false },
    accountId: { type: mongoose.Schema.Types.ObjectId, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
