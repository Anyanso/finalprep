// server/src/routes/stats.js
const router = require("express").Router();
const Course = require("../models/Course");
const Material = require("../models/Material");
const Session = require("../models/Session");

// GET /api/stats — global dashboard stats
router.get("/", async (req, res) => {
  try {
    const [totalCourses, totalMaterials, totalSessions, completedSessions] = await Promise.all([
      Course.countDocuments(),
      Material.countDocuments(),
      Session.countDocuments(),
      Session.find({ completed: true }).select("score correctQ totalQ courseId createdAt").lean(),
    ]);

    const avgScore =
      completedSessions.length
        ? Math.round(completedSessions.reduce((s, x) => s + (x.score || 0), 0) / completedSessions.length)
        : 0;

    // Score over time (last 20 completed sessions)
    const scoreHistory = completedSessions
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .slice(-20)
      .map((s) => ({ date: s.createdAt, score: s.score || 0 }));

    // Per-course stats
    const courseStats = await Promise.all(
      (await Course.find().lean()).map(async (c) => {
        const sessions = completedSessions.filter((s) => s.courseId.toString() === c._id.toString());
        return {
          courseId: c._id,
          courseName: c.name,
          courseCode: c.code,
          color: c.color,
          sessionCount: sessions.length,
          avgScore: sessions.length
            ? Math.round(sessions.reduce((s, x) => s + (x.score || 0), 0) / sessions.length)
            : null,
        };
      })
    );

    res.json({
      totalCourses,
      totalMaterials,
      totalSessions,
      completedSessions: completedSessions.length,
      avgScore,
      scoreHistory,
      courseStats,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
