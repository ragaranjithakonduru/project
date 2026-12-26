import mongoose from "mongoose";
const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: [
        "Innovative Thoughts",
        "Company Events",
        "Technical Discussions",
        "Work Experience",
        "Property Sales & Rentals",
        "Company Growth",
        "Employee Referrals",
        "Matrimonial",
        "Birthdays",
        "Travel & Get-togethers",
      ],
    },
    image: { type: String, default: "" },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    company: { type: String, required: true },
  },
  { timestamps: true },
);
export default mongoose.model("Post", postSchema);
