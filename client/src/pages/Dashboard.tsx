import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCourses, getStats } from "@/lib/api";
import type { Course, Stats } from "@/types";
import { BookOpen, Zap, Trophy, TrendingUp, ChevronRight, BarChart2 } from "lucide-react";
import CreateCourseModal from "@/components/dashboard/CreateCourseModal";

export default function Dashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([getCourses(), getStats()])
      .then(([c, s]) => { setCourses(c); setStats(s); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Dashboard</h1>
        <p className="text-muted font-mono text-sm mt-1">Your exam prep command centre</p>
      </div>

      {/* Stats row */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: <BookOpen size={18} />, label: "Courses", value: stats.totalCourses, color: "#7c5cfc" },
            { icon: <Zap size={18} />, label: "Sessions", value: stats.totalSessions, color: "#fc5c7d" },
            { icon: <Trophy size={18} />, label: "Completed", value: stats.completedSessions, color: "#f7c948" },
            { icon: <TrendingUp size={18} />, label: "Avg Score", value: stats.avgScore ? `${stats.avgScore}%` : "—", color: "#3dffa0" },
          ].map((s) => (
            <div key={s.label} className="bg-surface border border-border rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2" style={{ color: s.color }}>
                {s.icon}
                <span className="text-xs font-mono text-muted uppercase tracking-widest">{s.label}</span>
              </div>
              <div className="text-2xl font-extrabold tracking-tight">{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Courses */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold tracking-tight">Your Courses</h2>
        <button
          onClick={() => setShowCreate(true)}
          className="text-sm font-semibold text-accent hover:text-accent/80 transition-colors"
        >
          + Add course
        </button>
      </div>

      {courses.length === 0 ? (
        <EmptyState onAdd={() => setShowCreate(true)} />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((c) => (
            <CourseCard key={c._id} course={c} onClick={() => navigate(`/course/${c._id}`)} />
          ))}
        </div>
      )}

      {showCreate && (
        <CreateCourseModal
          onClose={() => setShowCreate(false)}
          onCreated={(c) => { setCourses((prev) => [c, ...prev]); setShowCreate(false); navigate(`/course/${c._id}`); }}
        />
      )}
    </div>
  );
}

function CourseCard({ course, onClick }: { course: Course; onClick: () => void }) {
  const score = course.lastSession?.score;
  return (
    <button
      onClick={onClick}
      className="bg-surface border border-border rounded-xl p-5 text-left hover:border-accent/50 transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(124,92,252,0.1)] group"
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm"
          style={{ background: course.color || "#7c5cfc" }}
        >
          {(course.code || course.name).slice(0, 2).toUpperCase()}
        </div>
        <ChevronRight size={16} className="text-muted group-hover:text-accent transition-colors" />
      </div>
      <div className="font-bold text-base mb-0.5 tracking-tight">{course.name}</div>
      {course.code && <div className="text-xs font-mono text-muted mb-3">{course.code}</div>}
      <div className="flex items-center gap-3 text-xs font-mono text-muted">
        <span>{course.materialCount || 0} materials</span>
        <span>·</span>
        <span>{course.sessionCount || 0} sessions</span>
        {score !== undefined && score !== null && (
          <>
            <span>·</span>
            <span className={score >= 70 ? "text-green" : score >= 50 ? "text-gold" : "text-accent2"}>
              Last: {score}%
            </span>
          </>
        )}
      </div>
    </button>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="border border-dashed border-border rounded-2xl p-16 text-center">
      <div className="text-4xl mb-4">📚</div>
      <div className="font-bold text-lg mb-2">No courses yet</div>
      <div className="text-muted font-mono text-sm mb-6">Create your first course to get started</div>
      <button
        onClick={onAdd}
        className="px-6 py-2.5 bg-accent hover:bg-accent/90 rounded-lg font-bold text-sm transition-all"
      >
        Create a course
      </button>
    </div>
  );
}

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-border border-t-accent rounded-full animate-spin" />
    </div>
  );
}
