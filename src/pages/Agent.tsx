import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  Briefcase,
  Brain,
  Database,
  GraduationCap,
  Map,
  Sparkles,
  Target,
} from "lucide-react";
import { useCareer } from "../store/CareerStore";
import { AgentComposer, AgentMessages } from "../components/AgentPanel";
import { chipToKind } from "../lib/agent";
import { directionById, rankJobs } from "../lib/scoring";
import { nextMilestone, milestoneView } from "../lib/roadmap";
import { LEARNING_MODULES } from "../data/catalog";
import { JOBS, OPPORTUNITIES } from "../data/workspace";
import { Badge, Button, Card, ProgressBar } from "../components/ui";
import { DemoNote, PageIntro } from "../components/bits";

const ACTIONS = [
  { kind: "roadmap-opportunity" as const, label: "Adjust my roadmap for this opportunity", icon: Map },
  { kind: "project-backend" as const, label: "Suggest a project for my backend skills", icon: Database },
  { kind: "tailor-fintech" as const, label: "Tailor my profile for fintech roles", icon: Target },
  { kind: "next-step" as const, label: "What should I do next?", icon: ArrowRight },
];

export default function Agent() {
  const { state, score, dispatch } = useCareer();
  const direction = directionById(state.targetRoleId);
  const next = nextMilestone(state);
  const learningOpen = LEARNING_MODULES.filter((m) => state.learning[m.id]?.status !== "complete");
  const jobs = useMemo(() => rankJobs(JOBS, state), [state]);
  const topOpp = [...OPPORTUNITIES].sort((a, b) => b.fit - a.fit)[0];

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="08 · AI Career Agent — contextual copilot"
        title={
          <>
            A copilot that <span className="text-gradient">acts on your workspace</span>.
          </>
        }
        description="Every suggestion changes real prototype state — roadmap milestones, projects or profile wording — and shows a short reasoning note. Responses are deterministic sample logic, not a live AI model."
        aside={
          <Badge tone="indigo">
            <Sparkles className="h-3 w-3" aria-hidden="true" /> Context-aware
          </Badge>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="flex h-[calc(100vh-15rem)] min-h-[520px] flex-col overflow-hidden">
          <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-400/30 bg-gradient-to-br from-indigo-600/40 to-cyan-500/20">
              <Bot className="h-4 w-4 text-indigo-200" aria-hidden="true" />
            </span>
            <div>
              <div className="text-[13.5px] font-semibold">Career Agent session</div>
              <div className="text-[11px] text-ink-faint">
                Working on: {direction.title} · readiness {score.total}%
              </div>
            </div>
            <Badge tone="muted" className="ml-auto">
              Demo logic
            </Badge>
          </div>

          <AgentMessages />

          <div className="border-t border-white/[0.06] px-3 py-2">
            <div className="flex flex-wrap gap-1.5">
              {["Adjust my roadmap for this opportunity", "Suggest a project for my backend skills", "Explain my readiness score"].map(
                (c) => (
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
                ),
              )}
            </div>
          </div>
          <AgentComposer />
        </Card>

        <aside className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <h2 className="font-display text-[15px] font-semibold">Context I'm using</h2>
            </div>
            <ul className="mt-3 space-y-3 text-[12px]">
              <li className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                <div className="label-eyebrow mb-1">North Star</div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink">{direction.title}</span>
                  <Link to="/discover" className="text-[10.5px] text-indigo-200 hover:text-indigo-100">
                    change
                  </Link>
                </div>
              </li>
              <li className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                <div className="label-eyebrow mb-1">Readiness</div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[14px]">{score.total}%</span>
                  <ProgressBar value={score.total} className="flex-1" thin label="Readiness" />
                </div>
              </li>
              <li className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                <div className="label-eyebrow mb-1">Next unlocked milestone</div>
                <div className="text-ink">{next?.title ?? "All complete"}</div>
                {next && (
                  <div className="mt-0.5 text-[10.5px] text-ink-ghost">
                    {milestoneView(state, next).status === "available" ? "Available now" : "Locked"}
                  </div>
                )}
              </li>
              <li className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                <div className="label-eyebrow mb-1">Open learning</div>
                <div className="flex items-center justify-between">
                  <span className="text-ink">{learningOpen.length} modules</span>
                  <GraduationCap className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
                </div>
              </li>
              <li className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                <div className="label-eyebrow mb-1">Strongest sample role</div>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-ink">{jobs[0].job.role}</span>
                  <span className="font-mono text-[11px] text-cyan-200">{jobs[0].score}%</span>
                </div>
              </li>
              <li className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                <div className="label-eyebrow mb-1">Highest-fit opportunity</div>
                <div className="truncate text-ink">{topOpp.title}</div>
                <div className="mt-0.5 text-[10.5px] text-ink-ghost">{topOpp.fit}% simulated fit</div>
              </li>
            </ul>
            <p className="mt-3 flex items-center gap-1 text-[10.5px] text-ink-ghost">
              <Briefcase className="h-3 w-3" aria-hidden="true" /> Read from your local prototype state
            </p>
          </Card>

          <Card className="p-5">
            <div className="label-eyebrow mb-3">One-click actions</div>
            <div className="space-y-2">
              {ACTIONS.map((a) => {
                const Icon = a.icon;
                return (
                  <Button
                    key={a.kind}
                    variant="secondary"
                    className="h-auto w-full justify-start py-2.5 text-left"
                    onClick={() => dispatch({ type: "AGENT_ACTION", kind: a.kind })}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-indigo-300" aria-hidden="true" />
                    <span className="text-[12px] font-normal">{a.label}</span>
                  </Button>
                );
              })}
            </div>
            <p className="mt-3 text-[10.5px] leading-relaxed text-ink-ghost">
              Each action edits prototype state and posts the reasoning above. Nothing is sent to an
              external service.
            </p>
          </Card>
        </aside>
      </div>

      <DemoNote>
        The Career Agent uses fixed rules and prewritten responses. It is not connected to an LLM
        provider, does not access external accounts, and its suggestions are illustrative — verify
        any career decision independently.
      </DemoNote>
    </div>
  );
}
