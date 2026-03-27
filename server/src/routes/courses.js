// server/src/routes/courses.js
const router = require("express").Router();
const Course = require("../models/Course");
const Material = require("../models/Material");
const Session = require("../models/Session");

// GET /api/courses — list all courses with counts
router.get("/", async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 }).lean();

    const enriched = await Promise.all(
      courses.map(async (c) => {
        const [materialCount, sessionCount, lastSession] = await Promise.all([
          Material.countDocuments({ courseId: c._id }),
          Session.countDocuments({ courseId: c._id }),
          Session.findOne({ courseId: c._id, completed: true })
            .sort({ completedAt: -1 })
            .select("score completedAt")
            .lean(),
        ]);
        return { ...c, materialCount, sessionCount, lastSession };
      })
    );

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/courses/:id
router.get("/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).lean();
    if (!course) return res.status(404).json({ error: "Course not found" });

    const [materials, recentSessions] = await Promise.all([
      Material.find({ courseId: course._id }).sort({ createdAt: -1 }).lean(),
      Session.find({ courseId: course._id })
        .sort({ createdAt: -1 })
        .limit(10)
        .select("-questions")
        .lean(),
    ]);

    res.json({ ...course, materials, recentSessions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/courses
router.post("/", async (req, res) => {
  try {
    const { name, code, description, color } = req.body;
    if (!name) return res.status(400).json({ error: "Course name is required" });
    const course = await Course.create({ name, code, description, color });
    res.status(201).json(course);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/courses/:id
router.patch("/:id", async (req, res) => {
  try {
    const { name, code, description, color } = req.body;
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { name, code, description, color },
      { new: true, runValidators: true }
    );
    if (!course) return res.status(404).json({ error: "Course not found" });
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/courses/:id — cascades to materials + sessions
router.delete("/:id", async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ error: "Course not found" });
    await Promise.all([
      Material.deleteMany({ courseId: req.params.id }),
      Session.deleteMany({ courseId: req.params.id }),
    ]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
