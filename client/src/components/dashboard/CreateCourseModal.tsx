import { useState } from "react";
import { createCourse } from "@/lib/api";
import type { Course } from "@/types";
import { X } from "lucide-react";
import toast from "react-hot-toast";

const COLORS = ["#7c5cfc", "#fc5c7d", "#3dffa0", "#f7c948", "#38bdf8", "#fb923c", "#e879f9"];

export default function CreateCourseModal({
  onClose, onCreated,
}: { onClose: () => void; onCreated: (c: Course) => void }) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(COLORS[0]);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const course = await createCourse({ name, code, description, color });
      onCreated(course);
      toast.success("Course created!");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to create course");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Overlay onClose={onClose}>
      <div className="bg-surface border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-extrabold tracking-tight">New Course</h2>
          <button onClick={onClose} className="text-muted hover:text-white transition-colors"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Course Name *">
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Organic Chemistry"
              className="w-full bg-surface2 border border-border rounded-lg px-3 py-2.5 text-sm text-white placeholder-muted focus:outline-none focus:border-accent transition-colors"
              required
            />
          </Field>
          <Field label="Course Code">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. CHEM 301"
              className="w-full bg-surface2 border border-border rounded-lg px-3 py-2.5 text-sm text-white placeholder-muted focus:outline-none focus:border-accent transition-colors"
            />
          </Field>
          <Field label="Description">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional short description"
              rows={2}
              className="w-full bg-surface2 border border-border rounded-lg px-3 py-2.5 text-sm text-white placeholder-muted focus:outline-none focus:border-accent transition-colors resize-none font-mono"
            />
          </Field>
          <Field label="Color">
            <div className="flex gap-2 mt-1">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="w-7 h-7 rounded-full transition-transform hover:scale-110"
                  style={{ background: c, ring: color === c ? "2px solid white" : "none", outline: color === c ? `2px solid ${c}` : "none", outlineOffset: "2px" }}
                />
              ))}
            </div>
          </Field>
          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="w-full py-2.5 bg-accent hover:bg-accent/90 disabled:opacity-40 rounded-lg font-bold text-sm transition-all"
          >
            {loading ? "Creating…" : "Create Course"}
          </button>
        </form>
      </div>
    </Overlay>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-mono text-muted uppercase tracking-widest mb-1.5">{label}</label>
      {children}
    </div>
  );
}

export function Overlay({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}
