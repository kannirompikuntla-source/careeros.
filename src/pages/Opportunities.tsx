import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CalendarClock,
  CheckCircle2,
  Filter,
  Plus,
  Radar,
  Sparkles,
  Trophy,
  Users,
  Wallet,
} from "lucide-react";
import { useCareer } from "../store/CareerStore";
import { OPPORTUNITIES } from "../data/workspace";
import { directionById } from "../lib/scoring";
import { Badge, Button, buttonClass, Card, EmptyState, ProgressBar } from "../components/ui";
import { DemoNote, PageIntro } from "../components/bits";
import type { OpportunityCategory, SkillLevel } from "../types";

const CATEGORIES: OpportunityCategory[] = ["Hackathon", "Open source", "Grant", "Fellowship"];
const LEVELS: SkillLevel[] = ["Beginner", "Intermediate", "Advanced"];

const categoryIcon = (c: OpportunityCategory) =>
  c === "Hackathon" ? Trophy : c === "Open source" ? Users : c === "Grant" ? Wallet : Sparkles;

export default function Opportunities() {
  const { state, dispatch, notify } = useCareer();
  const [category, setCategory] = useState<OpportunityCategory | "all">("all");
  const [level, setLevel] = useState<SkillLevel | "all">("all");
  const direction = directionById(state.targetRoleId);

  const list = useMemo(
    () =>
      OPPORTUNITIES.filter((o) => category === "all" || o.category === category)
        .filter((o) => level === "all" || o.level === level)
        .map((o) => {
          const focusHits = o.skills.filter((s) => direction.focuses.includes(s)).length;
          return { ...o, fit: Math.min(97, o.fit + focusHits * 2 - 2) };
        })
        .sort((a, b) => b.fit - a.fit),
    [category, level, direction],
  );

  const saved = OPPORTUNITIES.filter((o) => state.savedOpportunities.includes(o.id));
  const onRoadmap = new Set(state.roadmapOpportunities.map((o) => o.opportunityId));

  const addToRoadmap = (id: string, title: string) => {
    dispatch({ type: "ADD_OPPORTUNITY_MILESTONE", id });
    notify({
      tone: "success",
      title: "Added to your roadmap",
      description: `“${title}” is now a 3-point milestone in Real-World Proof and appears in your saved list.`,
    });
  };

  const save = (id: string, title: string) => {
    dispatch({ type: "SAVE_OPPORTUNITY", id });
    notify({
      tone: "info",
      title: "Saved to your radar",
      description: `${title} is in your saved list. Add it to the roadmap when you're ready to schedule it.`,
    });
  };

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="05 · Opportunities — hackathons & grants radar"
        title={
          <>
            Proof-of-work opportunities, <span className="text-gradient">filtered for you</span>.
          </>
        }
        description="A small illustrative feed of hackathons, open-source work, grants and fellowships. Fit is a simulated overlap with your skills — not a win probability or an acceptance forecast."
        aside={
          <Badge tone="cyan">
            <Radar className="h-3 w-3" aria-hidden="true" /> {OPPORTUNITIES.length} sample listings
          </Badge>
        }
      />

      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
            <span className="label-eyebrow">Category</span>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
            {(["all", ...CATEGORIES] as const).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
                className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                  category === c
                    ? "border-indigo-400/40 bg-indigo-500/15 text-indigo-100"
                    : "border-white/[0.08] text-ink-muted hover:text-ink"
                }`}
              >
                {c === "all" ? "All categories" : c}
              </button>
            ))}
          </div>
          <div className="h-4 w-px bg-white/[0.08]" aria-hidden="true" />
          <span className="label-eyebrow">Skill level</span>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by skill level">
            {(["all", ...LEVELS] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={level === l}
                onClick={() => setLevel(l)}
                className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                  level === l
                    ? "border-cyan-400/40 bg-cyan-500/10 text-cyan-100"
                    : "border-white/[0.08] text-ink-muted hover:text-ink"
                }`}
              >
                {l === "all" ? "Any level" : l}
              </button>
            ))}
          </div>
          <span className="ml-auto font-mono text-[11px] text-ink-faint" aria-live="polite">
            {list.length} result{list.length === 1 ? "" : "s"}
          </span>
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          {list.length === 0 ? (
            <EmptyState
              icon={<Radar className="h-5 w-5" />}
              title="No listings match those filters"
              description="Try a different category or skill level — the demo radar only holds six sample listings."
              action={
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setCategory("all");
                    setLevel("all");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {list.map((o) => {
                const Icon = categoryIcon(o.category);
                const isSaved = state.savedOpportunities.includes(o.id);
                const isOnRoadmap = onRoadmap.has(o.id);
                return (
                  <li key={o.id}>
                    <Card hover className="flex h-full flex-col p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-cyan-200">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div>
                            <Badge tone="muted">{o.category}</Badge>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono text-[16px] font-semibold text-ink">{o.fit}%</div>
                          <div className="text-[9px] uppercase tracking-wider text-ink-ghost">sim. fit</div>
                        </div>
                      </div>

                      <h3 className="mt-3 font-display text-[15px] font-semibold leading-snug">{o.title}</h3>
                      <p className="text-[11.5px] text-ink-faint">{o.org}</p>
                      <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">{o.description}</p>

                      <div className="mt-3 rounded-lg border border-indigo-400/15 bg-indigo-500/[0.05] px-3 py-2">
                        <div className="mb-1 flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-indigo-200/80">
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" /> Why it fits
                        </div>
                        <p className="text-[11.5px] leading-relaxed text-ink-muted">{o.fitRationale}</p>
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-1">
                        <Badge tone="muted">{o.level}</Badge>
                        {o.skills.slice(0, 3).map((s) => (
                          <Badge key={s} tone="muted">
                            {s}
                          </Badge>
                        ))}
                      </div>

                      <div className="mt-2 flex items-center gap-1.5 text-[11px] text-ink-faint">
                        <CalendarClock className="h-3 w-3" aria-hidden="true" /> {o.timing}
                      </div>

                      <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                        {isOnRoadmap ? (
                          <Link to="/roadmap" className={buttonClass("secondary", "sm")}>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" /> On roadmap
                          </Link>
                        ) : (
                          <Button size="sm" variant="primary" onClick={() => addToRoadmap(o.id, o.title)}>
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add to roadmap
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={isSaved}
                          onClick={() => save(o.id, o.title)}
                          aria-label={isSaved ? `${o.title} already saved` : `Save ${o.title}`}
                        >
                          {isSaved ? (
                            <BookmarkCheck className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                          ) : (
                            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {isSaved ? "Saved" : "Save"}
                        </Button>
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <aside className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[15px] font-semibold">Saved list</h2>
              <Badge tone="muted" mono>
                {saved.length}
              </Badge>
            </div>
            {saved.length === 0 ? (
              <p className="mt-3 text-[12px] leading-relaxed text-ink-faint">
                Nothing saved yet. Save a listing to compare it later, or add one straight to your
                roadmap as a milestone.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {saved.map((o) => (
                  <li key={o.id} className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-[12px] font-medium text-ink">{o.title}</div>
                        <div className="text-[10.5px] text-ink-faint">{o.category} · {o.level}</div>
                      </div>
                      <span className="font-mono text-[11px] text-cyan-200">{o.fit}%</span>
                    </div>
                    <div className="mt-2">
                      {onRoadmap.has(o.id) ? (
                        <Link
                          to="/roadmap"
                          className="inline-flex items-center gap-1 text-[11px] text-emerald-300 hover:text-emerald-200"
                        >
                          <CheckCircle2 className="h-3 w-3" /> On roadmap — view
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addToRoadmap(o.id, o.title)}
                          className="inline-flex items-center gap-1 text-[11px] text-indigo-200 hover:text-indigo-100"
                        >
                          <Plus className="h-3 w-3" /> Add to roadmap
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-5">
            <div className="label-eyebrow mb-2">Radar health</div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold">{state.roadmapOpportunities.length}</span>
              <span className="text-[12px] text-ink-faint">opportunity milestones on your roadmap</span>
            </div>
            <ProgressBar
              value={(state.roadmapOpportunities.filter((o) => o.complete).length / Math.max(1, state.roadmapOpportunities.length)) * 100}
              className="mt-3"
              tone="cyan"
              label="Opportunity milestones completed"
            />
            <Link
              to="/roadmap"
              className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-medium text-ink-muted hover:text-ink"
            >
              Review the timeline <ArrowRight className="h-3 w-3" />
            </Link>
          </Card>
        </aside>
      </div>

      <DemoNote>
        These are fictional, sample opportunities with made-up organisations, dates and fit
        estimates. Nothing is open for application, no external site is contacted, and adding one
        only creates a local roadmap milestone.
      </DemoNote>
    </div>
  );
}
