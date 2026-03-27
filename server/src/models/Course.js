// server/src/models/Course.js
const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, trim: true },
    description: { type: String, trim: true },
    color: { type: String, default: "#7c5cfc" },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

courseSchema.virtual("materials", {
  ref: "Material",
  localField: "_id",
  foreignField: "courseId",
});

courseSchema.virtual("sessions", {
  ref: "Session",
  localField: "_id",
  foreignField: "courseId",
});

module.exports = mongoose.model("Course", courseSchema);
