import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCourse, deleteMaterial, generateQuiz, deleteSession } from "@/lib/api";
import type { Course, Material, Session } from "@/types";
import { ArrowLeft, Trash2, Zap, FileText, Clock, CheckCircle, Plus } from "lucide-react";
import UploadMaterialsModal from "@/components/upload/UploadMaterialsModal";
import GenerateQuizModal from "@/components/quiz/GenerateQuizModal";
import toast from "react-hot-toast";

export default function CoursePage() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course & { materials: Material[]; recentSessions: Session[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [showGenerate, setShowGenerate] = useState(false);
  const [generating, setGenerating] = useState(false);

  async function load() {
    if (!courseId) return;
    try {
      const data = await getCourse(courseId);
      setCourse(data);
    } catch {
      toast.error("Course not found");
      navigate("/");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [courseId]);

  async function handleDeleteMaterial(id: string) {
    await deleteMaterial(id);
    setCourse((prev) => prev ? { ...prev, materials: prev.materials.filter((m) => m._id !== id) } : prev);
    toast.success("Material removed");
  }

  async function handleGenerate(opts: { count: number; difficulty: string; questionType: string; materialIds: string[] }) {
    if (!courseId) return;
    setGenerating(true);
    setShowGenerate(false);
    const tid = toast.loading("AI is generating your quiz…");
    try {
      const session = await generateQuiz({ courseId, ...opts });
      toast.dismiss(tid);
      toast.success("Quiz ready!");
      navigate(`/quiz/${session._id}`);
    } catch (err: any) {
      toast.dismiss(tid);
      toast.error(err.response?.data?.error || "Failed to generate quiz");
      setGenerating(false);
    }
  }

  async function handleDeleteSession(id: string) {
    await deleteSession(id);
    setCourse((prev) => prev ? { ...prev, recentSessions: prev.recentSessions.filter((s) => s._id !== id) } : prev);
    toast.success("Session deleted");
  }

  if (loading) return <Loader />;
  if (!course) return null;

  const pastQs = course.materials.filter((m) => m.type === "PAST_QUESTION");
  const courseMats = course.materials.filter((m) => m.type === "COURSE_MATERIAL");
  const notes = course.materials.filter((m) => m.type === "NOTES");

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Back + header */}
      <button onClick={() => navigate("/")} className="flex items-center gap-2 text-muted hover:text-white text-sm font-semibold mb-6 transition-colors">
        <ArrowLeft size={16} /> Dashboard
      </button>

      <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl flex items-center justify-center text-white font-extrabold text-lg" style={{ background: course.color }}>
            {(course.code || course.name).slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">{course.name}</h1>
            <div className="text-muted font-mono text-sm">{course.code}</div>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 px-4 py-2.5 border border-border hover:border-accent/50 rounded-lg text-sm font-semibold transition-all"
          >
            <Plus size={15} /> Add Materials
          </button>
          <button
            onClick={() => setShowGenerate(true)}
            disabled={generating || course.materials.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent/90 disabled:opacity-40 rounded-lg text-sm font-bold transition-all hover:-translate-y-0.5"
          >
            <Zap size={15} /> {generating ? "Generating…" : "Generate Quiz"}
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Materials */}
        <div>
          <h2 className="text-sm font-mono text-muted uppercase tracking-widest mb-3">Materials ({course.materials.length})</h2>
          {course.materials.length === 0 ? (
            <EmptyBox icon="📂" text="No materials yet" sub="Upload past exams or course notes to generate a quiz" action="Upload" onAction={() => setShowUpload(true)} />
          ) : (
            <div className="space-y-2">
              {[
                { label: "Past Questions", items: pastQs, badge: "bg-accent/15 text-accent" },
                { label: "Course Materials", items: courseMats, badge: "bg-accent2/15 text-accent2" },
                { label: "Notes", items: notes, badge: "bg-green/15 text-green" },
              ].map(({ label, items, badge }) =>
                items.map((m) => (
                  <div key={m._id} className="bg-surface border border-border rounded-xl p-3.5 flex items-start gap-3 group">
                    <FileText size={15} className="text-muted mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate">{m.name}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${badge}`}>{label}</span>
                        {m.fileSize && <span className="text-xs font-mono text-muted">{(m.fileSize / 1024).toFixed(1)}KB</span>}
                      </div>
                    </div>
                    <button onClick={() => handleDeleteMaterial(m._id)} className="text-muted hover:text-accent2 opacity-0 group-hover:opacity-100 transition-all">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Recent sessions */}
        <div>
          <h2 className="text-sm font-mono text-muted uppercase tracking-widest mb-3">Recent Sessions ({course.recentSessions.length})</h2>
          {course.recentSessions.length === 0 ? (
            <EmptyBox icon="🎯" text="No sessions yet" sub="Generate your first quiz to start practicing" />
          ) : (
            <div className="space-y-2">
              {course.recentSessions.map((s) => (
                <SessionRow key={s._id} session={s} onOpen={() => navigate(s.completed ? `/results/${s._id}` : `/quiz/${s._id}`)} onDelete={() => handleDeleteSession(s._id)} />
              ))}
            </div>
          )}
        </div>
      </div>

      {showUpload && (
        <UploadMaterialsModal
          courseId={courseId!}
          onClose={() => setShowUpload(false)}
          onUploaded={() => { setShowUpload(false); load(); }}
        />
      )}

      {showGenerate && (
        <GenerateQuizModal
          materials={course.materials}
          onClose={() => setShowGenerate(false)}
          onGenerate={handleGenerate}
        />
      )}
    </div>
  );
}

function SessionRow({ session, onOpen, onDelete }: { session: Session; onOpen: () => void; onDelete: () => void }) {
  const score = session.score;
  const scoreColor = score === undefined ? "" : score >= 70 ? "text-green" : score >= 50 ? "text-gold" : "text-accent2";
  return (
    <div className="bg-surface border border-border rounded-xl p-3.5 flex items-center gap-3 group hover:border-border/80 transition-colors">
      <div className="shrink-0">{session.completed ? <CheckCircle size={16} className="text-green" /> : <Clock size={16} className="text-gold" />}</div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold truncate">{session.title}</div>
        <div className="text-xs font-mono text-muted mt-0.5">
          {session.totalQ}Q · {session.difficulty} · {session.questionType}
          {score !== undefined && <span className={`ml-2 font-bold ${scoreColor}`}>{score}%</span>}
        </div>
      </div>
      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={onOpen} className="text-xs font-semibold text-accent hover:underline px-2 py-1">
          {session.completed ? "Review" : "Resume"}
        </button>
        <button onClick={onDelete} className="text-muted hover:text-accent2 transition-colors"><Trash2 size={13} /></button>
      </div>
    </div>
  );
}

function EmptyBox({ icon, text, sub, action, onAction }: { icon: string; text: string; sub: string; action?: string; onAction?: () => void }) {
  return (
    <div className="border border-dashed border-border rounded-xl p-8 text-center">
      <div className="text-2xl mb-2">{icon}</div>
      <div className="font-semibold text-sm mb-1">{text}</div>
      <div className="text-xs font-mono text-muted mb-4">{sub}</div>
      {action && onAction && (
        <button onClick={onAction} className="text-xs font-bold text-accent hover:underline">{action}</button>
      )}
    </div>
  );
}

function Loader() {
  return <div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-2 border-border border-t-accent rounded-full animate-spin" /></div>;
}
