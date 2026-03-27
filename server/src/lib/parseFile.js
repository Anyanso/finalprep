// server/src/lib/parseFile.js
const fs = require("fs");
const path = require("path");

async function extractText(filePath, originalName) {
  const ext = path.extname(originalName || filePath).toLowerCase();

  if ([".txt", ".md", ".csv"].includes(ext)) {
    return fs.readFileSync(filePath, "utf-8");
  }

  if (ext === ".pdf") {
    try {
      const pdfParse = require("pdf-parse");
      const buffer = fs.readFileSync(filePath);
      const data = await pdfParse(buffer);
      return data.text;
    } catch (e) {
      console.error("PDF parse error:", e.message);
      return "[PDF could not be parsed — try pasting the text directly]";
    }
  }

  if ([".docx", ".doc"].includes(ext)) {
    try {
      const buffer = fs.readFileSync(filePath);
      const text = buffer
        .toString("latin1")
        .replace(/[^\x20-\x7E\n\r\t]/g, " ")
        .replace(/\s{4,}/g, "\n")
        .trim();
      return text.length > 200 ? text : "[DOCX text could not be extracted — try pasting the content instead]";
    } catch {
      return "[DOCX parsing failed]";
    }
  }

  return "[Unsupported file type]";
}

module.exports = { extractText };
