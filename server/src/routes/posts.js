import { Router } from "express";
import multer from "multer";
import path from "path";
import { protect, verifiedOnly } from "../middleware/auth.js";
import Post from "../models/Post.js";
const router = Router();
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (_req, file, cb) =>
    cb(
      null,
      `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`,
    ),
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = ["image/jpeg", "image/png", "image/webp"].includes(
      file.mimetype,
    );
    cb(ok ? null : new Error("Only JPG, PNG and WEBP images are allowed"), ok);
  },
});
router.get("/", protect, verifiedOnly, async (req, res, next) => {
  try {
    const filter = { company: req.user.company };
    if (req.query.category) filter.category = req.query.category;
    const posts = await Post.find(filter)
      .populate("author", "name department")
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(posts);
  } catch (e) {
    next(e);
  }
});
router.post(
  "/",
  protect,
  verifiedOnly,
  upload.single("image"),
  async (req, res, next) => {
    try {
      const { title, description, category } = req.body;
      if (!title || !description || !category)
        return res
          .status(400)
          .json({ message: "Title, description and category are required" });
      const post = await Post.create({
        title,
        description,
        category,
        author: req.user._id,
        company: req.user.company,
        image: req.file ? `/uploads/${req.file.filename}` : "",
      });
      await post.populate("author", "name department");
      res.status(201).json(post);
    } catch (e) {
      next(e);
    }
  },
);
router.delete("/:id", protect, verifiedOnly, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (
      req.user.role !== "admin" &&
      String(post.author) !== String(req.user._id)
    )
      return res.status(403).json({ message: "Not allowed" });
    await post.deleteOne();
    res.json({ message: "Post deleted" });
  } catch (e) {
    next(e);
  }
});
export default router;
