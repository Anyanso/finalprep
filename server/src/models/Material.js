// server/src/models/Material.js
const mongoose = require("mongoose");

const materialSchema = new mongoose.Schema(
  {
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ["PAST_QUESTION", "COURSE_MATERIAL", "NOTES"],
      required: true,
    },
    content: { type: String, required: true },
    fileSize: { type: Number },
    originalName: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Material", materialSchema);
