import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, BookOpen, History, Plus, Zap } from "lucide-react";
import { useState } from "react";
import CreateCourseModal from "@/components/dashboard/CreateCourseModal";

export default function Layout() {
  const [showCreate, setShowCreate] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 border-r border-border bg-surface flex flex-col">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-border">
          <div className="text-xl font-extrabold tracking-tight">
            Final<span className="text-accent">●</span>Prep
          </div>
          <div className="text-xs font-mono text-muted mt-0.5">AI Exam Studio</div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                isActive ? "bg-accent/15 text-accent" : "text-muted hover:text-white hover:bg-surface2"
              }`
            }
          >
            <LayoutDashboard size={16} /> Dashboard
          </NavLink>
          <NavLink
            to="/history"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                isActive ? "bg-accent/15 text-accent" : "text-muted hover:text-white hover:bg-surface2"
              }`
            }
          >
            <History size={16} /> Session History
          </NavLink>
        </nav>

        {/* New course button */}
        <div className="p-4 border-t border-border">
          <button
            onClick={() => setShowCreate(true)}
            className="w-full flex items-center gap-2 justify-center px-4 py-2.5 bg-accent hover:bg-accent/90 rounded-lg text-sm font-bold transition-all hover:-translate-y-0.5"
          >
            <Plus size={15} /> New Course
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        {/* Top glow */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-0 right-1/4 w-[500px] h-[300px] bg-accent/4 rounded-full blur-[100px]" />
        </div>
        <div className="relative z-10">
          <Outlet />
        </div>
      </main>

      {showCreate && (
        <CreateCourseModal
          onClose={() => setShowCreate(false)}
          onCreated={(course) => { setShowCreate(false); navigate(`/course/${course._id}`); }}
        />
      )}
    </div>
  );
}
