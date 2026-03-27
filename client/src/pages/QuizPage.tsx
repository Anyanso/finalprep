import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getSession, submitAnswer, completeSession } from "@/lib/api";
import type { Session, Question, AnswerResult } from "@/types";
import { X, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

export default function QuizPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [shortInput, setShortInput] = useState("");
  const [scores, setScores] = useState({ correct: 0, wrong: 0 });

  useEffect(() => {
    if (!sessionId) return;
    getSession(sessionId).then((s: Session) => {
      if (s.completed) { navigate(`/results/${sessionId}`, { replace: true }); return; }
      setSession(s);
      setCurrentIdx(s.currentIndex || 0);
      setScores({ correct: s.correctQ, wrong: s.wrongQ });
      setLoading(false);
    }).catch(() => { toast.error("Session not found"); navigate("/"); });
  }, [sessionId]);

  const question: Question | undefined = session?.questions[currentIdx];
  const total = session?.questions.length || 0;
  const progress = total ? ((currentIdx) / total) * 100 : 0;
  const isLast = currentIdx === total - 1;

  async function handleMCQSelect(letter: string) {
    if (result || submitting || !sessionId) return;
    setSubmitting(true);
    try {
      const res = await submitAnswer(sessionId, currentIdx, letter);
      setResult(res);
      setScores((prev) => res.isCorrect ? { ...prev, correct: prev.correct + 1 } : { ...prev, wrong: prev.wrong + 1 });
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Error submitting answer");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleShortSubmit() {
    if (!shortInput.trim() || result || submitting || !sessionId) return;
    setSubmitting(true);
    try {
      const res = await submitAnswer(sessionId, currentIdx, shortInput.trim());
      setResult(res);
      setScores((prev) => res.isCorrect ? { ...prev, correct: prev.correct + 1 } : { ...prev, wrong: prev.wrong + 1 });
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Error submitting answer");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleNext() {
    if (!sessionId) return;
    if (isLast) {
      await completeSession(sessionId);
      navigate(`/results/${sessionId}`);
    } else {
      setCurrentIdx((i) => i + 1);
      setResult(null);
      setShortInput("");
    }
  }

  if (loading) return <FullLoader />;
  if (!session || !question) return null;

  const course = typeof session.courseId === "object" ? session.courseId : null;

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <button onClick={() => navigate(-1)} className="text-muted hover:text-white transition-colors"><X size={20} /></button>
        <div className="flex items-center gap-4 text-sm font-mono">
          <span className="text-muted">Q {currentIdx + 1} / {total}</span>
          <span className="text-green font-bold">✓ {scores.correct}</span>
          <span className="text-accent2 font-bold">✗ {scores.wrong}</span>
        </div>
        {course && <div className="text-xs font-mono text-muted">{(course as any).name}</div>}
      </div>

      {/* Progress */}
      <div className="h-1 bg-surface2">
        <div className="h-full bg-gradient-to-r from-accent to-accent2 transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      {/* Quiz area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIdx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.25 }}
            >
              {/* Question card */}
              <div className="bg-surface border border-border rounded-2xl p-7 mb-5 relative overflow-hidden">
                <div className="absolute top-0 right-0 text-[8rem] font-extrabold text-white/[0.03] leading-none pointer-events-none select-none pr-4">
                  {currentIdx + 1}
                </div>
                <div className="flex items-center gap-2 mb-4">
                  <span className={`text-xs font-mono px-2 py-1 rounded-full border ${question.type === "mcq" ? "bg-accent/10 border-accent/30 text-accent" : "bg-accent2/10 border-accent2/30 text-accent2"}`}>
                    {question.type === "mcq" ? "Multiple Choice" : "Short Answer"}
                  </span>
                  {question.source && <span className="text-xs font-mono text-muted">📎 {question.source}</span>}
                </div>
                <p className="text-xl font-bold leading-snug tracking-tight">{question.question}</p>
              </div>

              {/* MCQ Options */}
              {question.type === "mcq" && question.options && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {question.options.map((opt, i) => {
                    const letter = ["A", "B", "C", "D"][i];
                    const isChosen = result && question.userAnswer === letter;
                    const isCorrectOpt = result && question.correct === letter;
                    return (
                      <button
                        key={i}
                        onClick={() => handleMCQSelect(letter)}
                        disabled={!!result || submitting}
                        className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all font-medium text-sm leading-snug
                          ${!result ? "bg-surface border-border hover:border-accent hover:bg-accent/5 hover:-translate-y-0.5" : ""}
                          ${isCorrectOpt ? "bg-[#1a3a2a] border-green text-green" : ""}
                          ${isChosen && !result?.isCorrect ? "bg-[#3a1a1a] border-accent2 text-accent2" : ""}
                          ${result && !isCorrectOpt && !isChosen ? "opacity-40" : ""}
                        `}
                      >
                        <span className="shrink-0 w-6 h-6 bg-border/50 rounded-md flex items-center justify-center text-xs font-mono font-bold">{letter}</span>
                        <span>{opt.replace(/^[A-D]\.\s*/, "")}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Short Answer */}
              {question.type === "short" && (
                <div className="space-y-3">
                  <textarea
                    value={shortInput}
                    onChange={(e) => setShortInput(e.target.value)}
                    disabled={!!result}
                    placeholder="Type your answer here…"
                    rows={4}
                    onKeyDown={(e) => { if (e.key === "Enter" && e.ctrlKey) handleShortSubmit(); }}
                    className={`w-full bg-surface border rounded-xl px-4 py-3 text-sm font-mono leading-relaxed text-white placeholder-muted resize-none focus:outline-none transition-colors
                      ${result ? result.isCorrect ? "border-green bg-[#1a3a2a]" : "border-accent2 bg-[#3a1a1a]" : "border-border focus:border-accent"}
                    `}
                  />
                  {!result && (
                    <button
                      onClick={handleShortSubmit}
                      disabled={!shortInput.trim() || submitting}
                      className="px-6 py-2.5 bg-gradient-to-r from-accent to-accent2 rounded-xl font-bold text-sm disabled:opacity-40 transition-all hover:-translate-y-0.5"
                    >
                      {submitting ? "Grading…" : "Submit Answer ↵ Ctrl+Enter"}
                    </button>
                  )}
                </div>
              )}

              {/* Feedback */}
              <AnimatePresence>
                {result && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mt-4 rounded-xl p-4 border ${result.isCorrect ? "bg-[#1a3a2a] border-green" : "bg-[#2a1a1a] border-accent2"}`}
                  >
                    <div className={`font-bold text-sm mb-1 flex items-center gap-2 ${result.isCorrect ? "text-green" : "text-accent2"}`}>
                      {result.isCorrect ? "✓ Correct!" : "✗ Not quite"}
                    </div>
                    {!result.isCorrect && result.correctOption && (
                      <div className="text-sm text-white/80 mb-2 font-mono">
                        Correct: <span className="text-green font-bold">{result.correctOption}</span>
                      </div>
                    )}
                    {question.type === "short" && result.modelAnswer && (
                      <div className="text-sm text-white/70 mb-2 font-mono leading-relaxed">
                        <span className="text-muted">Model answer: </span>{result.modelAnswer}
                      </div>
                    )}
                    {result.feedback && result.feedback !== result.modelAnswer && (
                      <p className="text-sm text-white/70 font-mono leading-relaxed">{result.feedback}</p>
                    )}
                    {result.explanation && result.explanation !== result.feedback && (
                      <p className="text-sm text-white/60 font-mono leading-relaxed mt-1">{result.explanation}</p>
                    )}
                    {question.keywords?.length ? (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {question.keywords.map((k) => (
                          <span key={k} className="text-xs font-mono px-2 py-0.5 bg-white/10 rounded-full">{k}</span>
                        ))}
                      </div>
                    ) : null}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Next button */}
              {result && (
                <motion.button
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={handleNext}
                  className="w-full mt-4 flex items-center justify-center gap-2 py-3 bg-surface border border-border hover:border-accent/50 rounded-xl font-bold transition-all hover:-translate-y-0.5"
                >
                  {isLast ? "See Results →" : "Next Question"} <ChevronRight size={16} />
                </motion.button>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function FullLoader() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <div className="w-10 h-10 border-2 border-border border-t-accent rounded-full animate-spin" />
      <div className="text-sm font-mono text-muted">Loading session…</div>
    </div>
  );
}
