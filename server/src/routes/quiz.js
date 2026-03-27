// server/src/routes/quiz.js
const router = require("express").Router();
const Course = require("../models/Course");
const Material = require("../models/Material");
const Session = require("../models/Session");
const { generateQuestions } = require("../lib/ai");

// POST /api/quiz/generate
router.post("/generate", async (req, res) => {
  try {
    const {
      courseId,
      count = 10,
      difficulty = "mixed",
      questionType = "mixed",
      materialIds,       // optional: use specific materials
    } = req.body;

    if (!courseId) return res.status(400).json({ error: "courseId required" });

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ error: "Course not found" });

    // Fetch materials
    const query = { courseId };
    if (materialIds?.length) query._id = { $in: materialIds };
    const materials = await Material.find(query).lean();

    if (!materials.length) {
      return res.status(400).json({
        error: "No materials found. Upload past questions or course notes first.",
      });
    }

    // Bucket by type
    const pastQs = materials.filter((m) => m.type === "PAST_QUESTION").map((m) => m.content).join("\n\n---\n\n");
    const courseMats = materials.filter((m) => m.type === "COURSE_MATERIAL").map((m) => m.content).join("\n\n---\n\n");
    const notes = materials.filter((m) => m.type === "NOTES").map((m) => m.content).join("\n\n---\n\n");

    // Generate questions via AI
    const aiQuestions = await generateQuestions({
      pastQsText: pastQs,
      courseMatsText: courseMats,
      notesText: notes,
      count: Math.min(Math.max(parseInt(count), 3), 30),
      difficulty,
      questionType,
      courseName: `${course.name}${course.code ? ` (${course.code})` : ""}`,
    });

    // Map to schema
    const questions = aiQuestions.map((q, i) => ({
      type: q.type,
      question: q.question,
      options: q.options || [],
      correct: q.correct || null,
      modelAnswer: q.modelAnswer || null,
      keywords: q.keywords || [],
      explanation: q.explanation || "",
      source: q.source || "",
      ordinalIndex: i,
    }));

    // Create session in DB
    const session = await Session.create({
      courseId,
      title: `${course.name} — ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}`,
      difficulty,
      questionType,
      questions,
      totalQ: questions.length,
      currentIndex: 0,
    });

    res.status(201).json(session);
  } catch (err) {
    console.error("Quiz generate error:", err);
    res.status(500).json({ error: err.message || "Failed to generate quiz" });
  }
});

module.exports = router;
