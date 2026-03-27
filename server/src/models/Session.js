// server/src/models/Session.js
const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  type: { type: String, enum: ["mcq", "short"], required: true },
  question: { type: String, required: true },
  options: [String],        // MCQ: ["A. ...", "B. ...", ...]
  correct: String,          // MCQ: "A" | "B" | "C" | "D"
  modelAnswer: String,      // Short answer
  keywords: [String],       // Short answer key concepts
  explanation: String,
  source: String,
  ordinalIndex: { type: Number, required: true },
  // User's response
  userAnswer: String,
  isCorrect: Boolean,
  aiGradeFeedback: String,  // For short-answer AI grading
  answeredAt: Date,
});

const sessionSchema = new mongoose.Schema(
  {
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    title: { type: String, required: true },
    difficulty: { type: String, enum: ["easy", "medium", "hard", "mixed"], default: "mixed" },
    questionType: { type: String, enum: ["mcq", "short", "mixed"], default: "mixed" },
    questions: [questionSchema],
    totalQ: { type: Number, required: true },
    correctQ: { type: Number, default: 0 },
    wrongQ: { type: Number, default: 0 },
    score: Number,            // 0-100
    completed: { type: Boolean, default: false },
    completedAt: Date,
    currentIndex: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Compute score before save
sessionSchema.pre("save", function (next) {
  if (this.completed && this.totalQ > 0) {
    this.score = Math.round((this.correctQ / this.totalQ) * 100);
  }
  next();
});

module.exports = mongoose.model("Session", sessionSchema);
