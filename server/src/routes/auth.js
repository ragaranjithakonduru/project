import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
const router = Router();
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, employeeId, company, department } = req.body;
    if (!name || !email || !password || !employeeId || !company)
      return res
        .status(400)
        .json({
          message:
            "Name, email, password, employee ID and company are required",
        });
    if (password.length < 8)
      return res
        .status(400)
        .json({ message: "Password must contain at least 8 characters" });
    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      password: hash,
      employeeId,
      company,
      department,
    });
    res
      .status(201)
      .json({
        message:
          "Registration successful. Wait for administrator verification.",
        userId: user._id,
      });
  } catch (e) {
    if (e.code === 11000)
      return res
        .status(409)
        .json({ message: "Email or employee ID already registered" });
    next(e);
  }
});
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user || !(await bcrypt.compare(password || "", user.password)))
      return res.status(401).json({ message: "Invalid email or password" });
    if (!user.active)
      return res
        .status(403)
        .json({ message: "Account disabled. Contact administrator." });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "8h",
    });
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        verified: user.verified,
        company: user.company,
      },
    });
  } catch (e) {
    next(e);
  }
});
router.get("/me", protect, (req, res) => res.json({ user: req.user }));
export default router;
