import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getSession } from "@/lib/api";
import type { Session, Question } from "@/types";
import { ArrowLeft, RotateCcw, CheckCircle, XCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function ResultsPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const ringRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    if (!sessionId) return;
    getSession(sessionId).then((s: Session) => {
      setSession(s);
      setLoading(false);
      // Animate ring after mount
      setTimeout(() => {
        if (ringRef.current && s.score !== undefined) {
          const c = 2 * Math.PI * 70;
          ringRef.current.style.strokeDashoffset = String(c - (s.score / 100) * c);
        }
      }, 200);
    }).catch(() => navigate("/"));
  }, [sessionId]);

  if (loading || !session) return <Loader />;

  const course = typeof session.courseId === "object" ? (session.courseId as any) : null;
  const score = session.score ?? 0;
  const pct = Math.round(score);
  const circumference = 2 * Math.PI * 70;

  const grade = pct >= 90 ? { label: "Outstanding! 🎉", sub: "You're well prepared for your final." }
    : pct >= 75 ? { label: "Strong work! 💪", sub: "A bit more review and you'll nail it." }
    : pct >= 60 ? { label: "Decent start! 📈", sub: "Focus on the wrong answers below." }
    : { label: "Keep grinding! 🔥", sub: "Review the material and try again." };

  return (
    <div className="min-h-screen bg-bg">
      {/* Back */}
      <div className="px-8 py-5 border-b border-border flex items-center gap-4">
        <button onClick={() => navigate(course ? `/course/${course._id || course}` : "/")} className="flex items-center gap-2 text-muted hover:text-white text-sm font-semibold transition-colors">
          <ArrowLeft size={16} /> {course?.name || "Back"}
        </button>
        <div className="text-sm font-mono text-muted">{session.title}</div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12 text-center">
        {/* Score ring */}
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative w-44 h-44 mx-auto mb-6">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
            <defs>
              <linearGradient id="sg" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7c5cfc" />
                <stop offset="100%" stopColor="#fc5c7d" />
              </linearGradient>
            </defs>
            <circle cx="80" cy="80" r="70" fill="none" stroke="#2a2a3d" strokeWidth="6" />
            <circle ref={ringRef} cx="80" cy="80" r="70" fill="none" stroke="url(#sg)" strokeWidth="6"
              strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference}
              style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)" }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-4xl font-extrabold tracking-tight">{pct}%</div>
            <div className="text-xs font-mono text-muted uppercase tracking-widest">score</div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">{grade.label}</h1>
          <p className="text-muted font-mono text-sm mb-8">{grade.sub}</p>

          {/* Stats */}
          <div className="flex justify-center gap-4 mb-8">
            {[
              { label: "Correct", value: session.correctQ, color: "text-green" },
              { label: "Wrong", value: session.wrongQ, color: "text-accent2" },
              { label: "Total", value: session.totalQ, color: "text-white" },
            ].map((s) => (
              <div key={s.label} className="bg-surface border border-border rounded-xl px-6 py-4">
                <div className={`text-2xl font-extrabold ${s.color}`}>{s.value}</div>
                <div className="text-xs font-mono text-muted uppercase tracking-widest mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-center mb-12 flex-wrap">
            <button
              onClick={() => navigate(course ? `/course/${course._id || course}` : "/")}
              className="flex items-center gap-2 px-6 py-2.5 bg-accent hover:bg-accent/90 rounded-xl font-bold transition-all hover:-translate-y-0.5"
            >
              New Quiz
            </button>
            <button
              onClick={() => navigate(course ? `/course/${course._id || course}` : "/")}
              className="flex items-center gap-2 px-6 py-2.5 border border-border hover:border-accent/50 rounded-xl font-semibold transition-all"
            >
              <ArrowLeft size={14} /> Back to Course
            </button>
          </div>
        </motion.div>

        {/* Question review */}
        <div className="text-left">
          <h2 className="text-xs font-mono text-muted uppercase tracking-widest mb-4">Question Review</h2>
          <div className="space-y-3">
            {session.questions.map((q, i) => (
              <QuestionReview key={i} q={q} index={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function QuestionReview({ q, index }: { q: Question; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`rounded-xl border-l-4 border border-border bg-surface overflow-hidden ${q.isCorrect ? "border-l-green" : "border-l-accent2"}`}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-start gap-3 p-4 text-left hover:bg-surface2 transition-colors">
        <div className="shrink-0 mt-0.5">{q.isCorrect ? <CheckCircle size={16} className="text-green" /> : <XCircle size={16} className="text-accent2" />}</div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold leading-snug">{index + 1}. {q.question}</div>
          {!q.isCorrect && q.userAnswer && (
            <div className="text-xs font-mono text-accent2 mt-1">Your answer: {q.userAnswer}</div>
          )}
        </div>
        <div className="text-muted text-xs">{open ? "▲" : "▼"}</div>
      </button>
      {open && (
        <div className="px-4 pb-4 border-t border-border pt-3 space-y-2">
          {q.type === "mcq" && (
            <div className="text-xs font-mono">
              <span className="text-muted">Correct answer: </span>
              <span className="text-green font-bold">{q.correct} — {q.options?.find((o) => o.startsWith(q.correct!))?.replace(/^[A-D]\.\s*/, "")}</span>
            </div>
          )}
          {q.type === "short" && q.modelAnswer && (
            <div className="text-xs font-mono">
              <span className="text-muted">Model answer: </span>
              <span className="text-white/80">{q.modelAnswer}</span>
            </div>
          )}
          {q.explanation && (
            <div className="text-xs font-mono text-white/60 leading-relaxed">{q.explanation}</div>
          )}
          {q.aiGradeFeedback && q.aiGradeFeedback !== q.explanation && (
            <div className="text-xs font-mono text-white/50 leading-relaxed italic">{q.aiGradeFeedback}</div>
          )}
          {q.keywords?.length ? (
            <div className="flex flex-wrap gap-1 mt-1">
              {q.keywords.map((k) => <span key={k} className="text-xs font-mono px-1.5 py-0.5 bg-white/5 border border-border rounded">{k}</span>)}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

function Loader() {
  return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-border border-t-accent rounded-full animate-spin" /></div>;
}
