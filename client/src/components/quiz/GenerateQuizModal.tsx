import { useState } from "react";
import type { Material } from "@/types";
import { Overlay } from "@/components/dashboard/CreateCourseModal";
import { X, Zap } from "lucide-react";

interface Props {
  materials: Material[];
  onClose: () => void;
  onGenerate: (opts: { count: number; difficulty: string; questionType: string; materialIds: string[] }) => void;
}

export default function GenerateQuizModal({ materials, onClose, onGenerate }: Props) {
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState("mixed");
  const [questionType, setQuestionType] = useState("mixed");
  const [selectedIds, setSelectedIds] = useState<string[]>(materials.map((m) => m._id));

  function toggleMaterial(id: string) {
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  }

  const typeLabel: Record<string, string> = { PAST_QUESTION: "Past Q", COURSE_MATERIAL: "Material", NOTES: "Notes" };

  return (
    <Overlay onClose={onClose}>
      <div className="bg-surface border border-border rounded-2xl p-6 w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-extrabold tracking-tight">Generate Quiz</h2>
          <button onClick={onClose} className="text-muted hover:text-white"><X size={18} /></button>
        </div>

        <div className="space-y-5">
          {/* Question count */}
          <div>
            <label className="block text-xs font-mono text-muted uppercase tracking-widest mb-2">
              Number of Questions: <span className="text-accent font-bold">{count}</span>
            </label>
            <input type="range" min={3} max={30} value={count} onChange={(e) => setCount(+e.target.value)}
              className="w-full accent-accent" />
            <div className="flex justify-between text-xs font-mono text-muted mt-1"><span>3</span><span>30</span></div>
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-xs font-mono text-muted uppercase tracking-widest mb-2">Difficulty</label>
            <div className="grid grid-cols-4 gap-2">
              {["easy", "medium", "hard", "mixed"].map((d) => (
                <button key={d} onClick={() => setDifficulty(d)}
                  className={`py-2 rounded-lg text-xs font-bold capitalize border transition-all ${difficulty === d ? "border-accent bg-accent/10 text-white" : "border-border text-muted hover:border-border/60"}`}>
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Question type */}
          <div>
            <label className="block text-xs font-mono text-muted uppercase tracking-widest mb-2">Question Type</label>
            <div className="grid grid-cols-3 gap-2">
              {[{ v: "mixed", l: "Mixed" }, { v: "mcq", l: "MCQ Only" }, { v: "short", l: "Short Answer" }].map(({ v, l }) => (
                <button key={v} onClick={() => setQuestionType(v)}
                  className={`py-2 rounded-lg text-xs font-bold border transition-all ${questionType === v ? "border-accent bg-accent/10 text-white" : "border-border text-muted hover:border-border/60"}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Material selection */}
          <div>
            <label className="block text-xs font-mono text-muted uppercase tracking-widest mb-2">
              Source Materials ({selectedIds.length}/{materials.length} selected)
            </label>
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {materials.map((m) => (
                <label key={m._id} className="flex items-center gap-3 p-2.5 rounded-lg border border-border hover:border-border/60 cursor-pointer transition-colors">
                  <input type="checkbox" checked={selectedIds.includes(m._id)} onChange={() => toggleMaterial(m._id)}
                    className="accent-accent w-3.5 h-3.5" />
                  <span className="text-sm font-medium flex-1 truncate">{m.name}</span>
                  <span className="text-xs font-mono text-muted shrink-0">{typeLabel[m.type]}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={() => onGenerate({ count, difficulty, questionType, materialIds: selectedIds })}
            disabled={selectedIds.length === 0}
            className="w-full flex items-center justify-center gap-2 py-3 bg-accent hover:bg-accent/90 disabled:opacity-40 rounded-lg font-bold transition-all hover:-translate-y-0.5"
          >
            <Zap size={16} /> Generate {count} Questions
          </button>
        </div>
      </div>
    </Overlay>
  );
}
