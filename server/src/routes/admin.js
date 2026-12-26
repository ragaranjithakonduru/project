import { Router } from "express";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/auth.js";
const router = Router();
router.get("/users", protect, adminOnly, async (_req, res, next) => {
  try {
    res.json(await User.find().select("-password").sort({ createdAt: -1 }));
  } catch (e) {
    next(e);
  }
});
router.patch(
  "/users/:id/verify",
  protect,
  adminOnly,
  async (req, res, next) => {
    try {
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { verified: Boolean(req.body.verified) },
        { new: true },
      ).select("-password");
      if (!user) return res.status(404).json({ message: "User not found" });
      res.json(user);
    } catch (e) {
      next(e);
    }
  },
);
router.patch(
  "/users/:id/active",
  protect,
  adminOnly,
  async (req, res, next) => {
    try {
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { active: Boolean(req.body.active) },
        { new: true },
      ).select("-password");
      if (!user) return res.status(404).json({ message: "User not found" });
      res.json(user);
    } catch (e) {
      next(e);
    }
  },
);
export default router;
