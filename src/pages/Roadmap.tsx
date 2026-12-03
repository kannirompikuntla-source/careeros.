import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Flag,
  FolderGit2,
  Link2,
  Lock,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";
import { useCareer } from "../store/CareerStore";
import { reducer } from "../store/CareerStore";
import { MILESTONES } from "../data/roadmap";
import { PHASES, LEARNING_MODULES } from "../data/catalog";
import { computeScore, directionById } from "../lib/scoring";
import { milestoneView, phaseProgress, nextMilestone } from "../lib/roadmap";
import { opportunityById } from "../lib/opportunities";
import { Badge, Button, buttonClass, Card, ProgressBar, ProgressRing, Tabs } from "../components/ui";
import { DemoNote, PageIntro } from "../components/bits";
import type { Milestone } from "../types";

type Filter = "all" | "available" | "locked" | "complete";

const statusBadge = (s: ReturnType<typeof milestoneView>["status"]) =>
  s === "complete" ? "success" : s === "available" ? "indigo" : "muted";

const statusLabel = (s: ReturnType<typeof milestoneView>["status"]) =>
  s === "complete" ? "Complete" : s === "available" ? "Available" : "Locked";

export default function Roadmap() {
  const { state, dispatch, score, notify } = useCareer();
  const [filter, setFilter] = useState<Filter>("all");
  const direction = directionById(state.targetRoleId);
  const next = nextMilestone(state);
  const total = MILESTONES.length + state.roadmapOpportunities.length;
  const done =
    MILESTONES.filter((m) => state.milestones[m.id]?.complete).length +
    state.roadmapOpportunities.filter((o) => o.complete).length;

  const relevant = useMemo(
    () => new Set(direction.focuses as string[]),
    [direction],
  );

  const completeMilestone = (m: Milestone) => {
    const action = { type: "COMPLETE_MILESTONE" as const, id: m.id };
    const nextState = reducer(state, action);
    const delta = computeScore(nextState).total - score.total;
    dispatch(action);
    notify({
      tone: "success",
      title: `Milestone complete: ${m.title}`,
      description: `Career readiness ${score.total}% → ${computeScore(nextState).total}% (${delta >= 0 ? "+" : ""}${delta}). ${m.outcome}`,
    });
  };

  const visible = (m: Milestone) => {
    if (filter === "all") return true;
    return milestoneView(state, m).status === filter;
  };

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="02 · Roadmap — dynamic milestone timeline"
        title={
          <>
            Your path from <span className="text-gradient">foundation to job ready</span>.
          </>
        }
        description="Four phases, clear dependencies. Mark milestones complete as you actually finish them — each one moves your readiness score and unlocks what comes next."
        aside={
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-2.5">
            <ProgressRing value={score.total} size={44} stroke={4} label={`Readiness ${score.total}%`}>
              <span className="font-mono text-[11px] font-semibold">{score.total}</span>
            </ProgressRing>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-ink-ghost">Roadmap progress</div>
              <div className="font-mono text-[12.5px] text-ink">
                {done} / {total} milestones · {Math.round((done / total) * 100)}%
              </div>
            </div>
          </div>
        }
      />

      {next && (
        <Card className="relative overflow-hidden border-indigo-400/25 bg-gradient-to-r from-indigo-500/[0.09] to-transparent p-5">
          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-indigo-500/15 blur-3xl" />
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/30 bg-indigo-500/15 text-indigo-200">
              <Flag className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-[240px] flex-1">
              <div className="label-eyebrow text-indigo-200/80">Next best action · unlocked</div>
              <h2 className="mt-0.5 font-display text-[17px] font-semibold">{next.title}</h2>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                {next.description} <span className="text-ink-faint">Outcome: {next.outcome}</span>
              </p>
            </div>
            <Button
              variant="primary"
              className="w-full sm:w-auto"
              onClick={() => completeMilestone(next)}
            >
              <Check className="h-4 w-4" aria-hidden="true" /> Mark complete
            </Button>
          </div>
        </Card>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs<Filter>
          label="Filter milestones"
          value={filter}
          onChange={setFilter}
          tabs={[
            { id: "all", label: "All" },
            { id: "available", label: "Available" },
            { id: "locked", label: "Locked" },
            { id: "complete", label: "Complete" },
          ]}
        />
        <div className="flex items-center gap-2">
          <Badge tone="muted">
            <Target className="h-3 w-3" aria-hidden="true" /> Core for {direction.shortTitle}
          </Badge>
          <Link to="/opportunities" className={buttonClass("ghost", "sm")}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add an opportunity
          </Link>
        </div>
      </div>

      <div className="space-y-8">
        {PHASES.map((phase, phaseIndex) => {
          const prog = phaseProgress(state, phaseIndex);
          const list = MILESTONES.filter((m) => m.phase === phaseIndex).filter(visible);
          const custom = phaseIndex === 2 ? state.roadmapOpportunities : [];
          if (!list.length && !custom.length) return null;

          const accent = {
            indigo: "from-indigo-400 to-indigo-600 text-indigo-200 border-indigo-400/30 bg-indigo-500/10",
            cyan: "from-cyan-400 to-cyan-600 text-cyan-200 border-cyan-400/30 bg-cyan-500/10",
            violet: "from-violet-400 to-indigo-500 text-violet-200 border-violet-400/30 bg-violet-500/10",
            success: "from-emerald-400 to-cyan-500 text-emerald-200 border-emerald-400/30 bg-emerald-500/10",
          }[phase.accent];

          return (
            <section key={phase.id} aria-labelledby={`phase-${phase.id}`}>
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border font-mono text-[11px] font-semibold ${accent}`}
                >
                  0{phaseIndex + 1}
                </span>
                <div>
                  <h2 id={`phase-${phase.id}`} className="font-display text-[17px] font-semibold">
                    {phase.title}
                  </h2>
                  <p className="text-[12px] text-ink-faint">{phase.subtitle}</p>
                </div>
                <div className="ml-auto flex items-center gap-3">
                  <ProgressBar
                    value={prog.pct}
                    className="w-24 sm:w-36"
                    tone={phase.accent === "success" ? "success" : phase.accent === "violet" ? "violet" : phase.accent === "cyan" ? "cyan" : "indigo"}
                    label={`${phase.title} progress`}
                  />
                  <span className="font-mono text-[11.5px] text-ink-muted">
                    {prog.done}/{prog.total}
                  </span>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {list.map((m) => {
                  const view = milestoneView(state, m);
                  const isNext = next?.id === m.id;
                  const isCore = m.focus.some((f) => relevant.has(f));
                  const linkedLearning = m.learningIds
                    .map((id) => LEARNING_MODULES.find((l) => l.id === id))
                    .filter(Boolean);
                  return (
                    <Card
                      key={m.id}
                      hover
                      className={`flex flex-col p-4 transition-all ${
                        isNext ? "border-indigo-400/35 bg-indigo-500/[0.045]" : ""
                      } ${view.status === "locked" ? "opacity-[0.82]" : ""}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {view.status === "complete" ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                          ) : view.status === "available" ? (
                            <Circle className="h-4 w-4 text-indigo-300" aria-hidden="true" />
                          ) : (
                            <Lock className="h-4 w-4 text-ink-ghost" aria-hidden="true" />
                          )}
                          <h3 className="text-[13.5px] font-semibold text-ink">{m.title}</h3>
                        </div>
                        <Badge tone={statusBadge(view.status)}>{statusLabel(view.status)}</Badge>
                      </div>

                      <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">{m.description}</p>

                      <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-1.5">
                        <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-cyan-300/80" aria-hidden="true" />
                        <span className="text-[11px] leading-relaxed text-ink-faint">{m.outcome}</span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {isCore && (
                          <Badge tone="indigo">
                            <Target className="h-2.5 w-2.5" aria-hidden="true" /> Core for North Star
                          </Badge>
                        )}
                        {m.skills.slice(0, 3).map((s) => (
                          <Badge key={s} tone="muted">
                            {s}
                          </Badge>
                        ))}
                        <Badge tone="muted" mono>
                          +{m.points} pts
                        </Badge>
                      </div>

                      {view.status === "locked" && (
                        <div className="mt-2.5 rounded-lg border border-amber-400/15 bg-amber-500/[0.05] px-2.5 py-2">
                          <div className="flex items-center gap-1 text-[10.5px] font-medium text-amber-200">
                            <Lock className="h-2.5 w-2.5" aria-hidden="true" /> Unlocks when these are complete
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {view.missing.map((dep) => (
                              <a
                                key={dep.id}
                                href={`#milestone-${dep.id}`}
                                onClick={(e) => {
                                  e.preventDefault();
                                  document
                                    .getElementById(`card-${dep.id}`)
                                    ?.scrollIntoView({ block: "center" });
                                }}
                                className="rounded border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-ink-muted hover:text-ink"
                              >
                                {dep.title}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                        {view.status === "available" && (
                          <Button size="sm" variant="primary" onClick={() => completeMilestone(m)}>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" /> Mark complete
                          </Button>
                        )}
                        {view.status === "complete" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              dispatch({ type: "UNCOMPLETE_MILESTONE", id: m.id });
                              notify({
                                tone: "info",
                                title: `Reopened: ${m.title}`,
                                description: "Useful if you want to revisit the work. Dependent milestones may lock again.",
                              });
                            }}
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Undo
                          </Button>
                        )}
                        {linkedLearning[0] && (
                          <Link
                            to="/learn"
                            className="inline-flex items-center gap-1 text-[11.5px] text-ink-muted hover:text-ink"
                          >
                            <BookOpen className="h-3 w-3" aria-hidden="true" /> {linkedLearning[0]!.title}
                          </Link>
                        )}
                        {m.projectIds.length > 0 && (
                          <Link
                            to="/build"
                            className="inline-flex items-center gap-1 text-[11.5px] text-ink-muted hover:text-ink"
                          >
                            <FolderGit2 className="h-3 w-3" aria-hidden="true" /> Project
                          </Link>
                        )}
                      </div>
                      <span id={`card-${m.id}`} />
                    </Card>
                  );
                })}

                {custom.map((c) => (
                  <Card
                    key={c.id}
                    className="flex flex-col border-cyan-400/20 bg-cyan-500/[0.035] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Link2 className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                        <h3 className="text-[13.5px] font-semibold">{c.title}</h3>
                      </div>
                      <Badge tone={c.complete ? "success" : "cyan"}>
                        {c.complete ? "Complete" : "From Opportunities"}
                      </Badge>
                    </div>
                    <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">{c.description}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <Badge tone="muted" mono>
                        +{c.points} pts
                      </Badge>
                      <Badge tone="muted">{opportunityById(c.opportunityId)?.category}</Badge>
                      <Badge tone="muted">{opportunityById(c.opportunityId)?.timing}</Badge>
                    </div>
                    <div className="mt-auto pt-3">
                      {c.complete ? (
                        <span className="inline-flex items-center gap-1 text-[11.5px] text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Completed
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => {
                            const action = { type: "COMPLETE_OPPORTUNITY_MILESTONE" as const, id: c.id };
                            const nextState = reducer(state, action);
                            dispatch(action);
                            notify({
                              tone: "success",
                              title: `Opportunity milestone complete: ${c.title}`,
                              description: `Readiness ${score.total}% → ${computeScore(nextState).total}%.`,
                            });
                          }}
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" /> Mark complete
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h2 className="font-display text-[15px] font-semibold">How the score moves</h2>
          <p className="mt-1 max-w-2xl text-[12px] leading-relaxed text-ink-muted">
            Roadmap milestones carry 50% of your readiness score, weighted by depth (3–5 points each).
            Completing one immediately updates the header score and records why in the score panel.
            Learning progress (20%), proof of work (20%) and identity (10%) make up the rest.
          </p>
        </div>
        <Link to="/learn" className={buttonClass("secondary", "md")}>
          Continue learning <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </Card>

      <DemoNote>
        Milestones and their dependencies are sample content for Aarav's fictional profile. Marking
        one complete only changes this browser's prototype state.
      </DemoNote>
    </div>
  );
}
