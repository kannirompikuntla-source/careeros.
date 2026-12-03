import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ArrowUp, Bot, Lightbulb, Sparkles, X } from "lucide-react";
import { useCareer } from "../store/CareerStore";
import { chipToKind } from "../lib/agent";
import { directionById } from "../lib/scoring";
import { milestoneView } from "../lib/roadmap";
import { MILESTONES } from "../data/roadmap";
import { Badge, Button } from "./ui";
import type { ModuleId } from "../types";

const PAGE_OF: Record<string, ModuleId> = {
  "/discover": "discover",
  "/roadmap": "roadmap",
  "/learn": "learn",
  "/build": "build",
  "/opportunities": "opportunities",
  "/identity": "identity",
  "/jobs": "jobs",
  "/agent": "agent",
};

export function useModule(): ModuleId {
  const { pathname } = useLocation();
  return PAGE_OF[pathname] ?? "discover";
}

export function contextualChips(module: ModuleId): string[] {
  switch (module) {
    case "build":
      return ["Suggest a project for my backend skills", "What should I do next?"];
    case "identity":
      return ["Tailor my profile for fintech roles", "What should I do next?"];
    case "jobs":
      return ["Start a mock interview", "Explain my readiness score"];
    case "opportunities":
    case "roadmap":
      return ["Adjust my roadmap for this opportunity", "What should I do next?"];
    default:
      return ["What should I do next?", "Explain my readiness score"];
  }
}

export function agentContextLine(module: ModuleId, state: ReturnType<typeof useCareer>["state"]) {
  const available = MILESTONES.filter((m) => milestoneView(state, m).status === "available").length;
  const learningOpen = Object.values(state.learning).filter((l) => l.status !== "complete").length;
  const dir = directionById(state.targetRoleId);
  switch (module) {
    case "discover":
      return `You're on Discover. I can rank directions against your interests, then set one as your North Star.`;
    case "roadmap":
      return `You're on Roadmap: ${available} milestone${available === 1 ? "" : "s"} unlocked and ${learningOpen} learning items still open for ${dir.shortTitle}.`;
    case "learn":
      return `You're on Learn & Upskill. ${learningOpen} modules remain; the ones matching ${dir.shortTitle} come first.`;
    case "build":
      return `You're on Build & Showcase with ${state.projects.length} projects in the vault.`;
    case "opportunities":
      return `You're on Opportunities. Saved listings can become roadmap milestones in one step.`;
    case "identity":
      return `You're on Professional Identity. Your resume and portfolio card update from your milestones and projects.`;
    case "jobs":
      return `You're on Internships & Jobs. Every role has a simulated match estimate and a mock interview.`;
    default:
      return `Ask me about your score, roadmap, projects, or how to tailor your profile.`;
  }
}

export function AgentMessages({ compact = false }: { compact?: boolean }) {
  const { state, dispatch } = useCareer();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [state.agentMessages.length]);

  return (
    <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
      {state.agentMessages.map((m) =>
        m.role === "agent" ? (
          <div key={m.id} className="animate-fade-up">
            <div className="mb-1 flex items-center gap-1.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-md border border-indigo-400/30 bg-indigo-500/15">
                <Sparkles className="h-3 w-3 text-indigo-300" aria-hidden="true" />
              </span>
              <span className="text-[11px] font-medium text-ink-muted">Career Agent</span>
              <Badge tone="muted" className="ml-auto !px-1.5 !text-[9.5px]">
                demo logic
              </Badge>
            </div>
            <div className="rounded-xl rounded-tl-sm border border-white/[0.07] bg-white/[0.03] px-3.5 py-3 text-[13px] leading-relaxed text-ink">
              {m.text}
            </div>
            {m.reasoning && (
              <div className="mt-2 rounded-lg border border-cyan-400/15 bg-cyan-500/[0.04] px-3 py-2">
                <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-200/80">
                  <Lightbulb className="h-3 w-3" aria-hidden="true" /> Agent reasoning
                </div>
                <p className="text-[11.5px] leading-relaxed text-ink-muted">{m.reasoning}</p>
              </div>
            )}
            {m.chips && m.chips.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {m.chips.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      const kind = chipToKind(c);
                      if (kind === "chat") dispatch({ type: "AGENT_CHAT", text: c });
                      else dispatch({ type: "AGENT_ACTION", kind });
                    }}
                    className="rounded-lg border border-indigo-400/25 bg-indigo-500/[0.08] px-2.5 py-1 text-[11.5px] text-indigo-100 transition-colors hover:bg-indigo-500/20"
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div key={m.id} className="flex justify-end animate-fade-up">
            <div className="max-w-[85%] rounded-xl rounded-tr-sm bg-indigo-600/85 px-3.5 py-2.5 text-[13px] leading-relaxed text-white">
              {m.text}
            </div>
          </div>
        ),
      )}
      <div ref={endRef} />
      {compact && <span className="sr-only">Conversation updated</span>}
    </div>
  );
}

export function AgentComposer() {
  const { dispatch } = useCareer();
  const [text, setText] = useState("");

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    dispatch({ type: "AGENT_CHAT", text: t });
    setText("");
  };

  return (
    <form onSubmit={send} className="border-t border-white/[0.07] p-3">
      <label htmlFor="agent-input" className="sr-only">
        Message the Career Agent
      </label>
      <div className="flex items-end gap-2 rounded-xl border border-white/[0.09] bg-white/[0.03] p-1.5 focus-within:border-indigo-400/50">
        <textarea
          id="agent-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(e);
            }
          }}
          rows={1}
          placeholder="Ask about your next step…"
          className="max-h-24 min-h-[34px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[13px] text-ink placeholder:text-ink-ghost focus:outline-none"
        />
        <Button type="submit" variant="primary" size="sm" aria-label="Send message" disabled={!text.trim()}>
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
      <p className="mt-1.5 px-1 text-[10px] leading-relaxed text-ink-ghost">
        Sample responses from local rules — no live AI service, no data leaves this browser.
      </p>
    </form>
  );
}

export function AgentPanel() {
  const { agentOpen, setAgentOpen, state, dispatch } = useCareer();
  const module = useModule();
  const chips = useMemo(() => contextualChips(module), [module]);

  useEffect(() => {
    if (!agentOpen) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAgentOpen(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [agentOpen, setAgentOpen]);

  if (!agentOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
        onClick={() => setAgentOpen(false)}
        aria-hidden="true"
      />
      <aside
        aria-label="AI Career Agent"
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[420px] animate-fade-in flex-col border-l border-white/[0.08] bg-[#0b0b10]/97 shadow-2xl backdrop-blur-2xl"
      >
        <div className="flex h-16 items-center gap-3 border-b border-white/[0.07] px-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-400/30 bg-gradient-to-br from-indigo-600/40 to-cyan-500/20">
            <Bot className="h-4 w-4 text-indigo-200" aria-hidden="true" />
          </span>
          <div>
            <div className="text-[13.5px] font-semibold text-ink">AI Career Agent</div>
            <div className="text-[11px] text-ink-faint">Contextual · prototype simulation</div>
          </div>
          <button
            type="button"
            onClick={() => setAgentOpen(false)}
            aria-label="Close Career Agent"
            className="ml-auto rounded-lg p-1.5 text-ink-faint hover:bg-white/[0.06] hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-white/[0.06] bg-white/[0.015] px-4 py-2.5">
          <p className="text-[11.5px] leading-relaxed text-ink-muted">
            {agentContextLine(module, state)}
          </p>
        </div>

        <AgentMessages />

        <div className="border-t border-white/[0.06] px-3 py-2">
          <div className="flex flex-wrap gap-1.5">
            {chips.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  const kind = chipToKind(c);
                  if (kind === "chat") dispatch({ type: "AGENT_CHAT", text: c });
                  else dispatch({ type: "AGENT_ACTION", kind });
                }}
                className="rounded-lg border border-white/[0.1] bg-white/[0.03] px-2.5 py-1 text-[11.5px] text-ink-muted transition-colors hover:border-indigo-400/40 hover:text-ink"
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <AgentComposer />
      </aside>
    </>
  );
}
