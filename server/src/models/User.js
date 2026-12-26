import mongoose from "mongoose";
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    employeeId: { type: String, required: true, unique: true, trim: true },
    company: { type: String, required: true },
    department: String,
    role: { type: String, enum: ["employee", "admin"], default: "employee" },
    verified: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);
export default mongoose.model("User", userSchema);
