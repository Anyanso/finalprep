// server/src/routes/materials.js
const router = require("express").Router();
const fs = require("fs");
const Material = require("../models/Material");
const Course = require("../models/Course");
const upload = require("../middleware/upload");
const { extractText } = require("../lib/parseFile");

// GET /api/materials?courseId=xxx
router.get("/", async (req, res) => {
  try {
    const { courseId } = req.query;
    if (!courseId) return res.status(400).json({ error: "courseId required" });
    const materials = await Material.find({ courseId }).sort({ createdAt: -1 }).lean();
    res.json(materials);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/materials/upload — multipart file(s)
router.post("/upload", upload.array("files", 20), async (req, res) => {
  try {
    const { courseId, type } = req.body;
    if (!courseId) return res.status(400).json({ error: "courseId required" });
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ error: "Course not found" });

    const created = [];
    for (const file of req.files) {
      const content = await extractText(file.path, file.originalname);
      const mat = await Material.create({
        courseId,
        name: file.originalname,
        originalName: file.originalname,
        type: type || "COURSE_MATERIAL",
        content,
        fileSize: file.size,
      });
      created.push(mat);
      // Remove temp file
      fs.unlink(file.path, () => {});
    }

    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/materials/paste — raw text
router.post("/paste", async (req, res) => {
  try {
    const { courseId, name, content, type } = req.body;
    if (!courseId || !content) return res.status(400).json({ error: "courseId and content required" });

    const mat = await Material.create({
      courseId,
      name: name || "Pasted content",
      type: type || "NOTES",
      content,
      fileSize: Buffer.byteLength(content, "utf8"),
    });
    res.status(201).json(mat);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/materials/:id
router.delete("/:id", async (req, res) => {
  try {
    const mat = await Material.findByIdAndDelete(req.params.id);
    if (!mat) return res.status(404).json({ error: "Material not found" });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
