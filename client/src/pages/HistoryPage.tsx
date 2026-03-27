import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSessions, deleteSession } from "@/lib/api";
import type { Session } from "@/types";
import { CheckCircle, Clock, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

export default function HistoryPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getSessions().then((s: Session[]) => { setSessions(s); setLoading(false); });
  }, []);

  async function handleDelete(id: string) {
    await deleteSession(id);
    setSessions((prev) => prev.filter((s) => s._id !== id));
    toast.success("Session deleted");
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-border border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  const completed = sessions.filter((s) => s.completed);
  const inProgress = sessions.filter((s) => !s.completed);

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Session History</h1>
        <p className="text-muted font-mono text-sm mt-1">{sessions.length} total sessions</p>
      </div>

      {sessions.length === 0 ? (
        <div className="text-center py-24 text-muted font-mono text-sm">
          No sessions yet. Generate a quiz from a course to get started.
        </div>
      ) : (
        <div className="space-y-8">
          {inProgress.length > 0 && (
            <Section title="In Progress" sessions={inProgress} navigate={navigate} onDelete={handleDelete} />
          )}
          {completed.length > 0 && (
            <Section title="Completed" sessions={completed} navigate={navigate} onDelete={handleDelete} />
          )}
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  sessions,
  navigate,
  onDelete,
}: {
  title: string;
  sessions: Session[];
  navigate: ReturnType<typeof useNavigate>;
  onDelete: (id: string) => void;
}) {
  return (
    <div>
      <h2 className="text-xs font-mono text-muted uppercase tracking-widest mb-3">
        {title} ({sessions.length})
      </h2>
      <div className="space-y-2">
        {sessions.map((s) => {
          const course = typeof s.courseId === "object" ? (s.courseId as any) : null;
          const score = s.score;
          const scoreColor =
            score === undefined
              ? ""
              : score >= 70
              ? "text-green"
              : score >= 50
              ? "text-gold"
              : "text-accent2";

          return (
            <div
              key={s._id}
              className="bg-surface border border-border rounded-xl p-4 flex items-center gap-4 group hover:border-border/80 transition-colors"
            >
              <div className="shrink-0">
                {s.completed ? (
                  <CheckCircle size={18} className="text-green" />
                ) : (
                  <Clock size={18} className="text-gold" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">{s.title}</div>
                <div className="text-xs font-mono text-muted mt-0.5 flex items-center gap-2 flex-wrap">
                  {course && (
                    <span
                      className="px-1.5 py-0.5 rounded text-xs font-bold"
                      style={{ background: `${course.color}20`, color: course.color }}
                    >
                      {course.name}
                    </span>
                  )}
                  <span>{s.totalQ}Q</span>
                  <span>·</span>
                  <span className="capitalize">{s.difficulty}</span>
                  <span>·</span>
                  <span>
                    {s.questionType === "mixed"
                      ? "Mixed"
                      : s.questionType === "mcq"
                      ? "MCQ"
                      : "Short Answer"}
                  </span>
                  {score !== undefined && (
                    <span className={`font-bold ml-1 ${scoreColor}`}>{score}%</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() =>
                    navigate(s.completed ? `/results/${s._id}` : `/quiz/${s._id}`)
                  }
                  className="text-xs font-bold text-accent hover:underline"
                >
                  {s.completed ? "Review" : "Resume"}
                </button>
                <button
                  onClick={() => onDelete(s._id)}
                  className="text-muted hover:text-accent2 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
