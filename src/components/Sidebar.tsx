import { NavLink, useNavigate } from "react-router-dom";
import { ArrowUpRight, Sparkles, X } from "lucide-react";
import { NAV_ITEMS } from "../nav";
import { useCareer } from "../store/CareerStore";
import { directionById } from "../lib/scoring";
import { ProgressBar } from "./ui";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-[11px] border border-indigo-400/30 bg-gradient-to-br from-indigo-600/40 to-cyan-500/10 shadow-[0_0_24px_-6px_rgba(79,70,229,0.6)]">
        <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
          <path
            d="M10.5 21a6 6 0 1 1 7.2-9.4"
            fill="none"
            stroke="url(#logo-grad)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="21.6" cy="21" r="2.3" fill="#22D3EE" />
          <defs>
            <linearGradient id="logo-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#A5B4FC" />
              <stop offset="1" stopColor="#67E8F9" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      {!compact && (
        <div className="leading-none">
          <div className="font-display text-[17px] font-extrabold tracking-tight text-ink">
            Career<span className="text-indigo-300">OS</span>
          </div>
          <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-ink-ghost">
            Career workspace
          </div>
        </div>
      )}
    </div>
  );
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { state, score } = useCareer();
  const navigate = useNavigate();
  const direction = directionById(state.targetRoleId);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Logo />
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-ink-faint hover:bg-white/[0.06] hover:text-ink lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav aria-label="Main modules" className="mt-2 flex-1 overflow-y-auto px-3 pb-4">
        <div className="label-eyebrow px-3 pb-2 pt-3">Workspace</div>
        <ul className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <NavLink
                  to={item.path}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-gradient-to-r from-indigo-500/[0.16] to-transparent text-ink"
                        : "text-ink-muted hover:bg-white/[0.04] hover:text-ink"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 top-1/2 h-5 w-[2.5px] -translate-y-1/2 rounded-full bg-gradient-to-b from-indigo-400 to-cyan-400 transition-opacity ${
                          isActive ? "opacity-100" : "opacity-0"
                        }`}
                      />
                      <Icon
                        className={`h-[17px] w-[17px] shrink-0 transition-colors ${
                          isActive ? "text-indigo-300" : "text-ink-faint group-hover:text-ink-muted"
                        }`}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                      {item.id === "agent" && (
                        <Sparkles className="ml-auto h-3.5 w-3.5 text-cyan-300/70" aria-hidden="true" />
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
          <div className="flex items-center justify-between">
            <span className="label-eyebrow">Readiness</span>
            <span className="font-mono text-[13px] font-semibold text-indigo-200">{score.total}%</span>
          </div>
          <ProgressBar value={score.total} label="Career readiness score" className="mt-2.5" />
          <p className="mt-2.5 text-[11.5px] leading-relaxed text-ink-faint">
            Weighted progress across roadmap, learning, proof of work and identity.
          </p>
        </div>
      </nav>

      <div className="border-t border-white/[0.06] p-3">
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            navigate("/discover");
          }}
          className="group flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-white/[0.04]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-indigo-400/30 bg-gradient-to-br from-indigo-500/40 to-cyan-500/20 font-display text-[13px] font-bold text-white">
            AS
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-ink">
              {state.profile.name}
            </span>
            <span className="block truncate text-[11.5px] text-ink-faint">
              Target: {direction.shortTitle}
            </span>
          </span>
          <ArrowUpRight
            className="h-3.5 w-3.5 text-ink-ghost transition-colors group-hover:text-ink-muted"
            aria-hidden="true"
          />
        </button>
        <p className="mt-2 px-2 text-[10.5px] leading-relaxed text-ink-ghost">
          Fictional demo profile · prototype data, not a real student.
        </p>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-white/[0.06] bg-[#0b0b0f]/80 backdrop-blur-xl lg:block">
      <SidebarContent />
    </aside>
  );
}
