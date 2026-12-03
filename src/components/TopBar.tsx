import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Info,
  Menu,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  TrendingUp,
  X,
} from "lucide-react";
import { navById } from "../nav";
import { useCareer } from "../store/CareerStore";
import { directionById, scoreBand } from "../lib/scoring";
import { Badge, Button, ProgressBar, ProgressRing } from "./ui";
import { Logo } from "./Sidebar";
import type { ModuleId } from "../types";

function ScorePopover({ onClose }: { onClose: () => void }) {
  const { state, score } = useCareer();
  const band = scoreBand(score.total);
  const events = state.scoreEvents.slice(0, 4);
  return (
    <div
      role="dialog"
      aria-label="Career readiness breakdown"
      className="absolute right-0 top-[calc(100%+10px)] z-50 w-[340px] animate-scale-in rounded-2xl border border-white/[0.1] bg-[#0e0e14]/98 p-4 shadow-2xl backdrop-blur-2xl"
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="label-eyebrow">Career readiness</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-ink">{score.total}%</span>
            <Badge tone={band.tone === "muted" ? "muted" : band.tone}>{band.label}</Badge>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close score breakdown"
          className="rounded-md p-1 text-ink-faint hover:bg-white/[0.06] hover:text-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {score.parts.map((p) => (
          <div key={p.id}>
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-ink-muted">{p.label}</span>
              <span className="font-mono text-ink">
                {Math.round(p.value * 100)}%
                <span className="ml-1 text-ink-ghost">· {p.weight} wt</span>
              </span>
            </div>
            <ProgressBar value={p.value * 100} thin className="mt-1.5" label={p.label} />
            <div className="mt-1 text-[11px] text-ink-ghost">{p.detail}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 border-t border-white/[0.07] pt-3">
        <div className="label-eyebrow mb-2">What changed recently</div>
        {events.length === 0 ? (
          <p className="text-[12px] text-ink-faint">No changes yet.</p>
        ) : (
          <ul className="space-y-1.5">
            {events.map((e) => (
              <li key={e.id} className="flex items-start gap-2 text-[12px]">
                <span
                  className={`mt-0.5 shrink-0 font-mono text-[11px] ${
                    e.delta > 0 ? "text-emerald-300" : e.delta < 0 ? "text-rose-300" : "text-ink-faint"
                  }`}
                >
                  {e.delta > 0 ? `+${e.delta}` : e.delta === 0 ? "—" : e.delta}
                </span>
                <span className="text-ink-muted">{e.reason}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="mt-3 text-[10.5px] leading-relaxed text-ink-ghost">
        Sample scoring model for this prototype. It reflects progress in this workspace only — it is
        not an employer assessment.
      </p>
    </div>
  );
}

function ResetDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { resetDemo } = useCareer();

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="reset-title"
        aria-describedby="reset-desc"
        className="relative w-full max-w-md animate-scale-in rounded-2xl border border-white/[0.1] bg-[#0e0e14] p-6 shadow-2xl"
      >
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-rose-400/25 bg-rose-500/10 text-rose-300">
          <RotateCcw className="h-5 w-5" />
        </div>
        <h2 id="reset-title" className="font-display text-lg font-semibold">
          Reset the demo?
        </h2>
        <p id="reset-desc" className="mt-2 text-[13px] leading-relaxed text-ink-muted">
          This restores Aarav's original sample profile: 12 completed milestones, the 78% readiness
          score, and no saved opportunities or agent changes. Anything you changed in this browser
          session will be lost.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} autoFocus>
            Keep my changes
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              resetDemo();
              onClose();
            }}
          >
            Reset demo
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function TopBar({
  onOpenNav,
  activeModule,
}: {
  onOpenNav: () => void;
  activeModule: ModuleId;
}) {
  const { state, score, demo, startSimulation, setAgentOpen, agentOpen } = useCareer();
  const [scoreOpen, setScoreOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const scoreRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const item = navById(activeModule);
  const direction = directionById(state.targetRoleId);
  const delta = state.scoreEvents[0]?.delta ?? 0;
  const band = scoreBand(score.total);

  useEffect(() => {
    if (!scoreOpen) return;
    const handler = (e: MouseEvent) => {
      if (scoreRef.current && !scoreRef.current.contains(e.target as Node)) setScoreOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setScoreOpen(false);
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", esc);
    };
  }, [scoreOpen]);

  const isAgentPage = location.pathname.startsWith("/agent");

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#09090b]/75 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={onOpenNav}
          aria-label="Open navigation"
          className="rounded-lg border border-white/[0.08] p-2 text-ink-muted hover:bg-white/[0.05] hover:text-ink lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="hidden items-center gap-2 text-[12.5px] md:flex">
          <span className="whitespace-nowrap text-ink-ghost">Workspace</span>
          <span className="text-ink-ghost">/</span>
          <span className="whitespace-nowrap font-medium text-ink">{item.label}</span>
          <span className="hidden whitespace-nowrap text-ink-ghost 2xl:inline">· {item.eyebrow}</span>
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <Logo compact />
          <span className="max-w-[150px] truncate font-display text-sm font-semibold">{item.label}</span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          {state.demoSimulated && (
            <Badge tone="violet" className="hidden xl:inline-flex">
              Simulated progress applied
            </Badge>
          )}

          <button
            type="button"
            onClick={() => navigate("/discover")}
            className="hidden items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-1.5 text-left transition-colors hover:border-white/[0.15] lg:flex"
            aria-label={`Current target role: ${direction.title}. Open Discover to change it.`}
          >
            <Target className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-[10px] uppercase tracking-wider text-ink-ghost">
                Target role
              </span>
              <span className="block max-w-[150px] truncate text-[12px] font-medium text-ink">
                {direction.title}
              </span>
            </span>
          </button>

          <div className="relative" ref={scoreRef}>
            <button
              type="button"
              onClick={() => setScoreOpen((o) => !o)}
              aria-expanded={scoreOpen}
              aria-haspopup="dialog"
              className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.025] py-1 pl-1 pr-3 transition-colors hover:border-white/[0.15]"
            >
              <ProgressRing value={score.total} size={38} stroke={4} label={`Career readiness ${score.total}%`}>
                <span className="font-mono text-[11px] font-semibold text-ink">{score.total}</span>
              </ProgressRing>
              <span className="hidden text-left sm:block">
                <span className="flex items-center gap-1.5">
                  <span className="whitespace-nowrap text-[10px] uppercase tracking-wider text-ink-ghost">Readiness</span>
                  {delta !== 0 && (
                    <span
                      className={`inline-flex items-center gap-0.5 font-mono text-[10px] ${
                        delta > 0 ? "text-emerald-300" : "text-rose-300"
                      }`}
                    >
                      <TrendingUp className="h-3 w-3" aria-hidden="true" />
                      {delta > 0 ? `+${delta}` : delta}
                    </span>
                  )}
                </span>
                <span className="block whitespace-nowrap text-[12px] font-medium text-ink">{band.label}</span>
              </span>
              <Info className="hidden h-3.5 w-3.5 text-ink-ghost sm:block" aria-hidden="true" />
            </button>
            {scoreOpen && <ScorePopover onClose={() => setScoreOpen(false)} />}
          </div>

          <Button
            variant="subtle"
            size="sm"
            className="!px-2.5 md:!px-3"
            onClick={startSimulation}
            disabled={demo.active || state.demoSimulated}
            aria-label={
              state.demoSimulated
                ? "Simulation already applied — reset the demo to run it again"
                : "Simulate 30 days of progress"
            }
            title={state.demoSimulated ? "Simulation already applied — reset the demo to run it again" : undefined}
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">{demo.active ? "Simulating…" : "Simulate 30 days"}</span>
          </Button>

          <button
            type="button"
            onClick={() => setResetOpen(true)}
            aria-label="Reset demo"
            title="Reset demo"
            className="rounded-lg border border-white/[0.08] p-2 text-ink-muted transition-colors hover:border-white/[0.15] hover:text-ink"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          {!isAgentPage && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setAgentOpen(!agentOpen)}
              aria-expanded={agentOpen}
              className="hidden sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Career Agent
            </Button>
          )}
        </div>
      </div>

      {demo.active && (
        <div className="flex items-center gap-3 border-t border-indigo-400/20 bg-indigo-500/[0.07] px-4 py-2 sm:px-6">
          <span className="flex h-5 w-5 items-center justify-center">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-indigo-300/30 border-t-indigo-300" />
          </span>
          <span className="text-[12px] font-medium text-indigo-100">{demo.label}</span>
          <div className="ml-auto flex items-center gap-2">
            <ProgressBar
              value={((demo.step + 1) / demo.total) * 100}
              className="w-24 sm:w-40"
              label="Simulation progress"
            />
            <span className="font-mono text-[11px] text-indigo-200/80">
              {demo.step + 1}/{demo.total}
            </span>
          </div>
        </div>
      )}
      {demo.done && !demo.active && state.jobAlert && (
        <div className="flex items-center gap-3 border-t border-emerald-400/20 bg-emerald-500/[0.06] px-4 py-2 sm:px-6">
          <span className="text-[12px] font-medium text-emerald-200">
            30-day simulation finished — a new sample role matched your profile.
          </span>
          <button
            type="button"
            onClick={() => navigate("/jobs")}
            className="ml-auto inline-flex items-center gap-1 text-[12px] font-medium text-emerald-200 hover:text-emerald-100"
          >
            View match <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      <ResetDialog open={resetOpen} onClose={() => setResetOpen(false)} />
    </header>
  );
}
