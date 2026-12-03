import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { Sidebar, SidebarContent } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { AgentPanel, useModule } from "./components/AgentPanel";
import { DemoOverlay, Toasts } from "./components/Feedback";
import { useCareer } from "./store/CareerStore";
import Discover from "./pages/Discover";
import Roadmap from "./pages/Roadmap";
import Learn from "./pages/Learn";
import Build from "./pages/Build";
import Opportunities from "./pages/Opportunities";
import Identity from "./pages/Identity";
import Jobs from "./pages/Jobs";
import Agent from "./pages/Agent";

function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] lg:hidden">
      <div
        className="absolute inset-0 animate-fade-in bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        className="relative h-full w-[280px] animate-fade-in border-r border-white/[0.08] bg-[#0b0b0f] shadow-2xl"
      >
        <SidebarContent onNavigate={onClose} />
      </div>
    </div>
  );
}

export default function App() {
  const [navOpen, setNavOpen] = useState(false);
  const module = useModule();
  const location = useLocation();
  const { setAgentOpen, agentOpen, state } = useCareer();

  useEffect(() => {
    setNavOpen(false);
    setAgentOpen(false);
    window.scrollTo({ top: 0, behavior: "auto" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  return (
    <div className="min-h-screen">
      <Sidebar />
      <MobileNav open={navOpen} onClose={() => setNavOpen(false)} />

      <div className="lg:pl-[248px]">
        <TopBar onOpenNav={() => setNavOpen(true)} activeModule={module} />

        <main
          id="main"
          className="mx-auto w-full max-w-[1280px] px-4 pb-24 pt-6 sm:px-6 sm:pb-8 lg:px-8 lg:py-8"
        >
          <Routes>
            <Route path="/" element={<Navigate to="/discover" replace />} />
            <Route path="/discover" element={<Discover />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/build" element={<Build />} />
            <Route path="/opportunities" element={<Opportunities />} />
            <Route path="/identity" element={<Identity />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/agent" element={<Agent />} />
            <Route path="*" element={<Navigate to="/discover" replace />} />
          </Routes>

          <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5 text-[11px] text-ink-ghost">
            <span>
              CareerOS prototype · fictional demo profile ({state.profile.name}) · all data stays in
              this browser
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/70" /> No live AI, no external
              accounts connected
            </span>
          </footer>
        </main>
      </div>

      <AgentPanel />
      <Toasts />
      <DemoOverlay />

      {!agentOpen && module !== "agent" && (
        <button
          type="button"
          onClick={() => setAgentOpen(true)}
          aria-label="Open AI Career Agent"
          className="fixed bottom-20 right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-indigo-400/40 bg-indigo-600 text-white shadow-[0_10px_30px_-8px_rgba(79,70,229,0.9)] transition-transform hover:scale-105 sm:hidden"
        >
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
