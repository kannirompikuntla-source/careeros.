import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BriefcaseBusiness,
  CheckCircle2,
  Gauge,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useCareer } from "../store/CareerStore";
import { DIRECTIONS, INTERESTS } from "../data/catalog";
import { computeFit, computeSkillLevels, directionById, rankDirections, SKILL_LABELS } from "../lib/scoring";
import { JOBS } from "../data/workspace";
import { rankJobs } from "../lib/scoring";
import { Badge, Button, buttonClass, Card, ProgressBar, ProgressRing, SectionHeading } from "../components/ui";
import { DemoNote, DirectionIcon, PageIntro } from "../components/bits";
import type { InterestId, SkillId } from "../types";

export default function Discover() {
  const { state, dispatch, notify } = useCareer();
  const [showAll, setShowAll] = useState(false);

  const ranked = useMemo(
    () => rankDirections(state.selectedInterests, state.handsOn),
    [state.selectedInterests, state.handsOn],
  );
  const top3 = ranked.slice(0, 3);
  const direction = directionById(state.targetRoleId);
  const jobs = useMemo(() => rankJobs(JOBS, state), [state]);
  const levels = useMemo(() => computeSkillLevels(state), [state]);
  const strengths = (Object.keys(levels) as SkillId[])
    .filter((s) => levels[s] >= 3)
    .sort((a, b) => levels[b] - levels[a])
    .slice(0, 5);

  const toggle = (id: InterestId) => dispatch({ type: "TOGGLE_INTEREST", id });

  const setNorthStar = (id: typeof state.targetRoleId, title: string) => {
    dispatch({ type: "SET_TARGET", id });
    notify({
      tone: "success",
      title: `North Star set: ${title}`,
      description:
        "Roadmap relevance, learning order, project suggestions and job matches were recalculated. Your readiness score is unchanged.",
    });
  };

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="01 · Discover — career clarity engine"
        title={
          <>
            Find the direction that fits <span className="text-gradient">how you think</span>.
          </>
        }
        description="Pick the interests that genuinely pull you in, then see three directions ranked against them. Sample estimates only — the goal is a starting point you can defend, not a verdict."
        aside={
          <div className="flex items-center gap-2">
            <Badge tone="indigo">
              <Target className="h-3 w-3" aria-hidden="true" /> North Star: {direction.shortTitle}
            </Badge>
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-cyan-200 hover:text-cyan-100"
            >
              See roadmap <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        {/* Inputs */}
        <Card className="h-fit p-5">
          <SectionHeading
            eyebrow="Step 1"
            title="What pulls you in?"
            description="Select up to six. Change anything and the ranking recalculates immediately."
          />
          <div
            className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
            role="group"
            aria-label="Select your interests"
          >
            {INTERESTS.map((i) => {
              const active = state.selectedInterests.includes(i.id);
              return (
                <button
                  key={i.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggle(i.id)}
                  className={`group flex items-center gap-2 rounded-xl border px-3 py-2 text-left transition-all duration-200 ${
                    active
                      ? "border-indigo-400/50 bg-indigo-500/15 text-ink shadow-[0_0_20px_-8px_rgba(99,102,241,0.8)]"
                      : "border-white/[0.08] bg-white/[0.02] text-ink-muted hover:border-white/[0.16] hover:text-ink"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-md border ${
                      active
                        ? "border-indigo-400/40 bg-indigo-500/20 text-indigo-200"
                        : "border-white/[0.08] bg-white/[0.03] text-ink-faint"
                    }`}
                  >
                    {active ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <span>
                    <span className="block text-[12.5px] font-medium">{i.label}</span>
                    <span className="hidden text-[10.5px] text-ink-ghost sm:block">{i.blurb}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 text-[11px] text-ink-ghost" aria-live="polite">
            {state.selectedInterests.length} of 8 selected
            {state.selectedInterests.length >= 6 && " · maximum reached"}
          </div>

          <div className="mt-6 border-t border-white/[0.06] pt-5">
            <div className="flex items-center justify-between">
              <label htmlFor="hands-on" className="text-[13px] font-medium text-ink">
                How hands-on do you want to be?
              </label>
              <span className="font-mono text-[12px] text-cyan-200">{state.handsOn}%</span>
            </div>
            <input
              id="hands-on"
              type="range"
              min={0}
              max={100}
              step={1}
              value={state.handsOn}
              onChange={(e) => dispatch({ type: "SET_HANDS_ON", value: Number(e.target.value) })}
              className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/[0.1] accent-indigo-500"
              aria-valuetext={`${state.handsOn}% build-focused`}
            />
            <div className="mt-1.5 flex justify-between text-[10.5px] text-ink-ghost">
              <span>Strategy &amp; research</span>
              <span>Building &amp; shipping</span>
            </div>
            <p className="mt-3 text-[11.5px] leading-relaxed text-ink-faint">
              This nudges the ranking slightly — it never overrides your interests. Scores are
              deterministic sample estimates.
            </p>
          </div>

          <div className="mt-6 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
            <div className="label-eyebrow mb-2">Your current strengths</div>
            <div className="flex flex-wrap gap-1.5">
              {strengths.map((s) => (
                <Badge key={s} tone="cyan">
                  {SKILL_LABELS[s]}
                </Badge>
              ))}
            </div>
            <Link
              to="/learn"
              className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-medium text-ink-muted hover:text-ink"
            >
              Close a skill gap <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </Card>

        {/* Ranking */}
        <div className="space-y-4">
          <SectionHeading
            eyebrow="Step 2"
            title="Your top three directions"
            description="Fit = overlap between your selected interests and what each role spends its days on."
            action={
              <Badge tone="muted" mono>
                {state.selectedInterests.length} interests · {state.handsOn}% hands-on
              </Badge>
            }
          />

          {state.selectedInterests.length === 0 ? (
            <Card className="p-8 text-center">
              <Gauge className="mx-auto h-6 w-6 text-ink-faint" />
              <p className="mt-3 text-sm text-ink-muted">
                Select at least one interest to see ranked directions.
              </p>
            </Card>
          ) : (
            <ul className="space-y-3">
              {top3.map((fit, index) => {
                const d = fit.direction;
                const isNorthStar = d.id === state.targetRoleId;
                const jobsInFamily = jobs.filter((j) => j.job.family === d.id);
                return (
                  <li key={d.id}>
                    <Card
                      hover
                      className={`relative overflow-hidden p-5 animate-fade-up ${
                        isNorthStar ? "border-indigo-400/30 bg-indigo-500/[0.05]" : ""
                      }`}
                    >
                      {index === 0 && (
                        <span className="absolute right-4 top-4">
                          <Badge tone="success">Best fit</Badge>
                        </span>
                      )}
                      <div className="flex items-start gap-4">
                        <ProgressRing value={fit.fit} size={72} stroke={5} label={`${d.title} fit ${fit.fit}%`}>
                          <div className="text-center">
                            <div className="font-mono text-[15px] font-semibold text-ink">{fit.fit}%</div>
                            <div className="text-[8.5px] uppercase tracking-wider text-ink-ghost">fit</div>
                          </div>
                        </ProgressRing>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-[16px] font-semibold text-ink">{d.title}</h3>
                            {isNorthStar && (
                              <Badge tone="solid">
                                <Target className="h-2.5 w-2.5" aria-hidden="true" /> North Star
                              </Badge>
                            )}
                          </div>
                          <p className="mt-0.5 text-[12.5px] text-ink-muted">{d.tagline}</p>
                          <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">{fit.note}</p>

                          <div className="mt-3 grid grid-cols-3 gap-2">
                            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
                              <div className="flex items-center gap-1 text-[9.5px] uppercase tracking-wider text-ink-ghost">
                                <Wallet className="h-3 w-3" aria-hidden="true" /> Salary
                              </div>
                              <div className="mt-0.5 font-mono text-[11.5px] text-ink">{d.salarySample}</div>
                            </div>
                            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
                              <div className="flex items-center gap-1 text-[9.5px] uppercase tracking-wider text-ink-ghost">
                                <TrendingUp className="h-3 w-3" aria-hidden="true" /> Demand
                              </div>
                              <div className="mt-0.5 flex items-center gap-1.5">
                                <span className="font-mono text-[11.5px] text-ink">{d.demandSample}</span>
                                <span className="text-[10px] text-ink-faint">{d.demandLabel}</span>
                              </div>
                            </div>
                            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
                              <div className="flex items-center gap-1 text-[9.5px] uppercase tracking-wider text-ink-ghost">
                                <BriefcaseBusiness className="h-3 w-3" aria-hidden="true" /> Sample roles
                              </div>
                              <div className="mt-0.5 font-mono text-[11.5px] text-ink">{jobsInFamily.length}</div>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <Button
                              size="sm"
                              variant={isNorthStar ? "secondary" : "primary"}
                              disabled={isNorthStar}
                              onClick={() => setNorthStar(d.id, d.title)}
                            >
                              {isNorthStar ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Current North Star
                                </>
                              ) : (
                                <>
                                  <Target className="h-3.5 w-3.5" aria-hidden="true" /> Set as North Star
                                </>
                              )}
                            </Button>
                            <span className="text-[10.5px] text-ink-ghost">
                              Sample salary range · not a verified market quote
                            </span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.015] px-4 py-3">
            <div>
              <div className="text-[12.5px] font-medium text-ink">
                {showAll ? "All six directions, ranked" : "Three more directions in the full list"}
              </div>
              <div className="text-[11px] text-ink-faint">
                Lower fits are still valid starting points — fit is not a prediction.
              </div>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setShowAll((s) => !s)} aria-expanded={showAll}>
              {showAll ? "Hide" : "Show all"}
            </Button>
          </div>

          {showAll && (
            <Card className="divide-y divide-white/[0.05] p-2 animate-fade-in">
              {ranked.map((fit, i) => {
                const d = fit.direction;
                return (
                  <div key={d.id} className="flex items-center gap-3 px-3 py-2.5">
                    <span className="w-4 font-mono text-[11px] text-ink-ghost">{i + 1}</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-ink-muted">
                      <DirectionIcon direction={d} className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-medium text-ink">{d.title}</span>
                      <span className="block truncate text-[11px] text-ink-faint">{d.tagline}</span>
                    </span>
                    <ProgressBar value={fit.fit} className="hidden w-28 sm:block" label={`${d.title} fit`} />
                    <span className="w-9 text-right font-mono text-[12px] text-ink">{fit.fit}%</span>
                  </div>
                );
              })}
            </Card>
          )}
        </div>
      </div>

      {/* North star effect */}
      <Card className="p-5">
        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-indigo-300" aria-hidden="true" />
              <h2 className="font-display text-[16px] font-semibold">
                What changes when you set a North Star
              </h2>
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">
              Your North Star is a hypothesis, not a contract. Right now it is{" "}
              <span className="font-medium text-ink">{direction.title}</span>. It changes four things
              across the workspace:
            </p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {[
                ["Roadmap", "Milestones in your focus are marked “Core for your North Star”."],
                ["Learn & Upskill", "Matching modules move to the top of the recommendations."],
                ["Build & Showcase", "Suggested projects are ordered by the skills you need next."],
                ["Internships & Jobs", "Roles in this family get a small match boost."],
              ].map(([t, d]) => (
                <li key={t} className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
                  <div className="text-[11.5px] font-medium text-ink">{t}</div>
                  <div className="mt-0.5 text-[11px] leading-relaxed text-ink-faint">{d}</div>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
            <div className="label-eyebrow mb-3">Next best action</div>
            <p className="text-[13px] leading-relaxed text-ink">
              {direction.why}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link to="/roadmap" className={buttonClass("primary", "sm")}>
                Open roadmap <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to="/learn" className={buttonClass("secondary", "sm")}>
                View recommended learning
              </Link>
            </div>
          </div>
        </div>
        <DemoNote className="mt-4">
          Salary ranges, demand indices, fit percentages and the sample roles are illustrative
          numbers generated for this prototype. They are not sourced from job boards or salary
          surveys, and fit is not a prediction of hiring outcomes.
        </DemoNote>
      </Card>

      <p className="sr-only">
        Direction details:{" "}
        {DIRECTIONS.map((d) => `${d.title}: ${computeFit(d, state.selectedInterests, state.handsOn).fit} percent fit`).join("; ")}
      </p>
    </div>
  );
}
