// server/src/lib/ai.js
const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

/**
 * Generate exam questions from course materials.
 */
async function generateQuestions({ pastQsText, courseMatsText, notesText, count, difficulty, questionType, courseName }) {
  const typeInstruction =
    questionType === "mcq"
      ? "ALL questions MUST be multiple choice with exactly 4 options labeled A, B, C, D."
      : questionType === "short"
      ? "ALL questions MUST be short-answer / open-ended."
      : "Create a balanced mix of multiple choice AND short-answer questions.";

  const diffInstruction =
    difficulty === "easy"   ? "Questions should be straightforward — basic recall and definitions."
    : difficulty === "hard" ? "Questions should be challenging — application, analysis, synthesis, edge cases."
    : difficulty === "medium" ? "Questions should require understanding and application, not just recall."
    : "Vary difficulty: include easy, medium, and hard questions.";

  const prompt = `You are an expert exam question generator helping a student prepare for their ${courseName} final exam.

${pastQsText    ? `## PAST EXAM QUESTIONS (use as style/topic reference)\n${pastQsText.slice(0, 7000)}\n\n` : ""}
${courseMatsText? `## COURSE MATERIALS\n${courseMatsText.slice(0, 5000)}\n\n` : ""}
${notesText     ? `## STUDENT NOTES\n${notesText.slice(0, 3000)}\n\n` : ""}

Generate exactly ${count} exam-prep questions.
${typeInstruction}
${diffInstruction}

Rules:
- Questions MUST be directly relevant to the provided content
- MCQ: exactly 4 options in format ["A. ...", "B. ...", "C. ...", "D. ..."], correct is just the letter "A"/"B"/"C"/"D"
- Short answer: include 3–6 keywords that signal a complete answer
- Explanations must be educational and thorough (2-4 sentences)
- source: brief reference like "Midterm Q3", "Chapter 2", "Lecture: DNA Replication"

Respond ONLY with a raw JSON array. No markdown, no backticks, no preamble.

MCQ item:
{"type":"mcq","question":"...","options":["A. ...","B. ...","C. ...","D. ..."],"correct":"A","explanation":"...","source":"..."}

Short answer item:
{"type":"short","question":"...","modelAnswer":"...","keywords":["kw1","kw2","kw3"],"explanation":"...","source":"..."}`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
  });

  const raw = response.content.map((b) => b.text || "").join("");
  const clean = raw.replace(/```json|```/gi, "").trim();

  try {
    return JSON.parse(clean);
  } catch {
    const match = clean.match(/\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]);
    throw new Error("AI returned unparseable response");
  }
}

/**
 * Grade a short-answer response using AI.
 */
async function gradeShortAnswer({ question, modelAnswer, keywords, userAnswer }) {
  const prompt = `You are grading a student's short-answer exam response.

Question: ${question}
Model Answer: ${modelAnswer}
Key concepts expected: ${keywords.join(", ")}
Student's Answer: ${userAnswer}

Grade fairly. Consider the answer correct (score >= 60) if it demonstrates understanding of the core concept, even if worded differently or incomplete.

Respond ONLY with raw JSON:
{"correct":true,"score":85,"feedback":"Brief constructive feedback: what they got right and what was missing."}`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 256,
    messages: [{ role: "user", content: prompt }],
  });

  const raw = response.content.map((b) => b.text || "").join("");
  const clean = raw.replace(/```json|```/gi, "").trim();
  return JSON.parse(clean);
}

module.exports = { generateQuestions, gradeShortAnswer };
