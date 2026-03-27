// server/src/index.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 5000;

// Ensure uploads dir exists
const uploadDir = process.env.UPLOAD_DIR || "./uploads";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/courses", require("./routes/courses"));
app.use("/api/materials", require("./routes/materials"));
app.use("/api/sessions", require("./routes/sessions"));
app.use("/api/quiz", require("./routes/quiz"));
app.use("/api/stats", require("./routes/stats"));

// Health check
app.get("/api/health", (_, res) => res.json({ status: "ok", ts: new Date() }));

// MongoDB
mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/finalprep")
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });
