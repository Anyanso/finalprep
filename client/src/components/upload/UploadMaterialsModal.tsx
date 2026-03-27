import { useRef, useState } from "react";
import { uploadMaterials, pasteMaterial } from "@/lib/api";
import { Overlay } from "@/components/dashboard/CreateCourseModal";
import { X, Upload, FileText, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

type MaterialType = "PAST_QUESTION" | "COURSE_MATERIAL" | "NOTES";

const TYPE_OPTIONS: { value: MaterialType; label: string; desc: string }[] = [
  { value: "PAST_QUESTION", label: "Past Questions", desc: "Quizzes, midterms, assignments" },
  { value: "COURSE_MATERIAL", label: "Course Material", desc: "Slides, textbook chapters" },
  { value: "NOTES", label: "Notes", desc: "Personal notes, summaries" },
];

export default function UploadMaterialsModal({ courseId, onClose, onUploaded }: { courseId: string; onClose: () => void; onUploaded: () => void }) {
  const [type, setType] = useState<MaterialType>("PAST_QUESTION");
  const [files, setFiles] = useState<File[]>([]);
  const [pasteText, setPasteText] = useState("");
  const [pasteName, setPasteName] = useState("");
  const [tab, setTab] = useState<"file" | "paste">("file");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit() {
    setLoading(true);
    try {
      if (tab === "file" && files.length > 0) {
        await uploadMaterials(courseId, type, files);
        toast.success(`${files.length} file(s) uploaded!`);
      } else if (tab === "paste" && pasteText.trim()) {
        await pasteMaterial(courseId, pasteName || "Pasted content", pasteText, type);
        toast.success("Content saved!");
      } else {
        toast.error("Nothing to upload");
        return;
      }
      onUploaded();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files);
    setFiles((prev) => [...prev, ...dropped]);
  }

  return (
    <Overlay onClose={onClose}>
      <div className="bg-surface border border-border rounded-2xl p-6 w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-extrabold tracking-tight">Add Materials</h2>
          <button onClick={onClose} className="text-muted hover:text-white"><X size={18} /></button>
        </div>

        {/* Type selector */}
        <div className="mb-4">
          <label className="block text-xs font-mono text-muted uppercase tracking-widest mb-2">Material Type</label>
          <div className="grid grid-cols-3 gap-2">
            {TYPE_OPTIONS.map((o) => (
              <button
                key={o.value}
                onClick={() => setType(o.value)}
                className={`p-2.5 rounded-lg border text-left transition-all ${type === o.value ? "border-accent bg-accent/10 text-white" : "border-border text-muted hover:border-border/80"}`}
              >
                <div className="text-xs font-bold">{o.label}</div>
                <div className="text-xs font-mono opacity-70 mt-0.5 leading-tight">{o.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Tab */}
        <div className="flex gap-1 bg-surface2 p-1 rounded-lg mb-4">
          {(["file", "paste"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`flex-1 py-1.5 text-sm font-semibold rounded-md transition-colors capitalize ${tab === t ? "bg-surface text-white" : "text-muted"}`}>
              {t === "file" ? "Upload Files" : "Paste Text"}
            </button>
          ))}
        </div>

        {tab === "file" ? (
          <div>
            <div
              onClick={() => inputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className="border border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-accent/50 transition-colors mb-3"
            >
              <Upload size={24} className="text-muted mx-auto mb-2" />
              <div className="text-sm font-semibold">Drop files or click to browse</div>
              <div className="text-xs font-mono text-muted mt-1">PDF, DOCX, TXT, MD — max 20MB each</div>
              <input ref={inputRef} type="file" multiple accept=".pdf,.docx,.doc,.txt,.md,.csv" className="hidden" onChange={(e) => setFiles(Array.from(e.target.files || []))} />
            </div>
            {files.length > 0 && (
              <div className="space-y-1 max-h-36 overflow-y-auto">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs font-mono bg-surface2 rounded-lg px-3 py-2">
                    <FileText size={12} className="text-accent shrink-0" />
                    <span className="flex-1 truncate">{f.name}</span>
                    <button onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))} className="text-muted hover:text-accent2"><Trash2 size=    {12} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <input
              value={pasteName}
              onChange={(e) => setPasteName(e.target.value)}
              placeholder="Name (e.g. Week 5 lecture notes)"
              className="w-full bg-surface2 border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted focus:outline-none focus:border-accent transition-colors"
            />
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Paste questions, notes, or any course content here…"
              rows={6}
              className="w-full bg-surface2 border border-border rounded-lg px-3 py-2.5 text-sm text-white placeholder-muted focus:outline-none focus:border-accent transition-colors resize-none font-mono leading-relaxed"
            />
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading || (tab === "file" ? files.length === 0 : !pasteText.trim())}
          className="w-full mt-4 py-2.5 bg-accent hover:bg-accent/90 disabled:opacity-40 rounded-lg font-bold text-sm transition-all"
        >
          {loading ? "Uploading…" : "Save Materials"}
        </button>
      </div>
    </Overlay>
  );
}
