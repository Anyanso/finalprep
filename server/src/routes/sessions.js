// server/src/routes/sessions.js
const router = require("express").Router();
const Session = require("../models/Session");
const { gradeShortAnswer } = require("../lib/ai");

// GET /api/sessions?courseId=xxx
router.get("/", async (req, res) => {
  try {
    const { courseId } = req.query;
    const query = courseId ? { courseId } : {};
    const sessions = await Session.find(query)
      .sort({ createdAt: -1 })
      .select("-questions")
      .populate("courseId", "name code color")
      .lean();
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sessions/:id — full session with questions
router.get("/:id", async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate("courseId", "name code color")
      .lean();
    if (!session) return res.status(404).json({ error: "Session not found" });
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sessions/:id/answer — submit answer for a question
router.post("/:id/answer", async (req, res) => {
  try {
    const { questionIndex, userAnswer } = req.body;
    if (userAnswer === undefined || questionIndex === undefined) {
      return res.status(400).json({ error: "questionIndex and userAnswer required" });
    }

    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ error: "Session not found" });
    if (session.completed) return res.status(400).json({ error: "Session already completed" });

    const q = session.questions[questionIndex];
    if (!q) return res.status(400).json({ error: "Invalid question index" });
    if (q.userAnswer !== undefined) return res.status(400).json({ error: "Already answered" });

    let isCorrect = false;
    let feedback = "";
    let aiGradeFeedback = "";

    if (q.type === "mcq") {
      isCorrect = userAnswer.trim().toUpperCase() === q.correct.trim().toUpperCase();
      feedback = isCorrect
        ? "Correct!"
        : `The correct answer is ${q.correct}. ${q.explanation}`;
    } else {
      // AI-grade short answer
      try {
        const grade = await gradeShortAnswer({
          question: q.question,
          modelAnswer: q.modelAnswer,
          keywords: q.keywords,
          userAnswer,
        });
        isCorrect = grade.correct;
        aiGradeFeedback = grade.feedback;
        feedback = grade.feedback;
      } catch {
        // Fallback: keyword matching
        const lower = userAnswer.toLowerCase();
        const hits = q.keywords.filter((k) => lower.includes(k.toLowerCase())).length;
        isCorrect = q.keywords.length > 0 ? hits / q.keywords.length >= 0.4 : true;
        feedback = isCorrect ? "Good answer!" : `Key concepts to include: ${q.keywords.join(", ")}`;
      }
    }

    // Update question
    session.questions[questionIndex].userAnswer = userAnswer;
    session.questions[questionIndex].isCorrect = isCorrect;
    session.questions[questionIndex].aiGradeFeedback = aiGradeFeedback;
    session.questions[questionIndex].answeredAt = new Date();

    if (isCorrect) session.correctQ += 1;
    else session.wrongQ += 1;

    session.currentIndex = Math.max(session.currentIndex, questionIndex + 1);
    session.markModified("questions");
    await session.save();

    res.json({
      isCorrect,
      feedback,
      explanation: q.explanation,
      modelAnswer: q.modelAnswer,
      correctAnswer: q.type === "mcq" ? q.correct : null,
      correctOption: q.type === "mcq" ? q.options?.find((o) => o.startsWith(q.correct)) : null,
      keywords: q.keywords,
    });
  } catch (err) {
    console.error("Answer error:", err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sessions/:id/complete
router.post("/:id/complete", async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ error: "Session not found" });
    session.completed = true;
    session.completedAt = new Date();
    await session.save();
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/sessions/:id
router.delete("/:id", async (req, res) => {
  try {
    await Session.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
