import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  CircleDashed,
  ExternalLink,
  FolderGit2,
  Github,
  Loader2,
  Plus,
  Rocket,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useCareer, reducer } from "../store/CareerStore";
import { computeScore, computeSkillLevels, directionById, SKILL_LABELS } from "../lib/scoring";
import { Badge, Button, Card, EmptyState, Modal, ProgressBar, Tabs } from "../components/ui";
import { DemoNote, PageIntro } from "../components/bits";
import type { ProjectSeed, ProjectStatus, SkillId } from "../types";

const STATUS_META: Record<ProjectStatus, { label: string; tone: "muted" | "cyan" | "warning" | "success" | "indigo" }> = {
  idea: { label: "Idea", tone: "muted" },
  planned: { label: "Planned", tone: "cyan" },
  "in-progress": { label: "In progress", tone: "warning" },
  shipped: { label: "Shipped", tone: "success" },
};

const ALL_SKILLS: SkillId[] = [
  "typescript",
  "react",
  "node",
  "sql",
  "llm",
  "rag",
  "system-design",
  "cloud",
  "testing",
  "python",
  "security",
  "product",
  "vector-db",
  "dsa",
];

export default function Build() {
  const { state, dispatch, score, notify } = useCareer();
  const [selected, setSelected] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [tab, setTab] = useState<"suggested" | "vault">("suggested");
  const direction = directionById(state.targetRoleId);
  const levels = useMemo(() => computeSkillLevels(state), [state]);
  const project = state.projects.find((p) => p.id === selected) ?? null;

  const ranked = useMemo(() => {
    const focus = direction.focuses as string[];
    return [...state.projects].sort((a, b) => {
      const aF = a.focus.filter((f) => focus.includes(f)).length + (a.status === "shipped" ? -1 : 0);
      const bF = b.focus.filter((f) => focus.includes(f)).length + (b.status === "shipped" ? -1 : 0);
      return bF - aF;
    });
  }, [state.projects, direction]);

  const suggested = ranked.filter((p) => p.status !== "shipped");
  const vault = ranked.filter((p) => p.status === "shipped");
  const badges = Array.from(new Set(state.projects.flatMap((p) => (p.status === "shipped" ? p.badges : []))));

  const update = (id: string, patch: Partial<ProjectSeed>, reason?: string) => {
    const action = { type: "UPDATE_PROJECT" as const, id, patch };
    const nextState = reducer(state, action);
    dispatch(action);
    const delta = computeScore(nextState).total - score.total;
    notify({
      tone: "success",
      title: reason ?? `Updated ${state.projects.find((p) => p.id === id)?.title}`,
      description:
        delta !== 0
          ? `Readiness ${score.total}% → ${computeScore(nextState).total}% (${delta > 0 ? "+" : ""}${delta}).`
          : "Saved to your local prototype vault.",
    });
  };

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="04 · Build & Showcase — proof-of-work studio"
        title={
          <>
            Projects that make your <span className="text-gradient">claims credible</span>.
          </>
        }
        description="Suggestions are ordered by your North Star and the skill gaps your roadmap still has. Every project states which skills it demonstrates — and what evidence it should produce."
        aside={
          <Button variant="primary" size="sm" onClick={() => setCreating(true)}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> New project idea
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Projects shipped", value: `${vault.length}/${state.projects.length}`, icon: Rocket },
          { label: "Badges earned", value: String(badges.length), icon: Award },
          { label: "Skill gaps covered", value: `${direction.focuses.filter((s) => levels[s] >= 3).length}/${direction.focuses.length}`, icon: Sparkles },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="flex items-center gap-3 p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-indigo-200">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <div className="font-mono text-[17px] font-semibold text-ink">{s.value}</div>
                <div className="text-[11px] text-ink-faint">{s.label}</div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs<"suggested" | "vault">
          label="Project views"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "suggested", label: `Suggested (${suggested.length})` },
            { id: "vault", label: `Proof-of-Work Vault (${vault.length})` },
          ]}
        />
        <Badge tone="muted">Ordered for {direction.shortTitle}</Badge>
      </div>

      {tab === "suggested" ? (
        suggested.length === 0 ? (
          <EmptyState
            icon={<FolderGit2 className="h-5 w-5" />}
            title="Every suggestion is shipped"
            description="Nothing left in the pipeline for this North Star. Create your own idea, or switch direction in Discover."
            action={
              <Button variant="secondary" size="sm" onClick={() => setCreating(true)}>
                <Plus className="h-3.5 w-3.5" /> New project idea
              </Button>
            }
          />
        ) : (
          <ul className="grid gap-4 lg:grid-cols-2">
            {suggested.map((p) => (
              <ProjectCard key={p.id} p={p} levels={levels} onOpen={() => setSelected(p.id)} />
            ))}
          </ul>
        )
      ) : vault.length === 0 ? (
        <EmptyState
          icon={<Rocket className="h-5 w-5" />}
          title="Your vault is empty"
          description="Ship a project and it will appear here with its impact summary, badges and example links."
        />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {vault.map((p) => (
            <ProjectCard key={p.id} p={p} levels={levels} onOpen={() => setSelected(p.id)} shipped />
          ))}
        </ul>
      )}

      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-[15px] font-semibold">Badges in your vault</h2>
            <p className="mt-1 text-[12px] text-ink-muted">
              Earned by shipping projects. Badges are local prototype markers — not verified credentials.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {badges.length ? (
              badges.map((b) => (
                <Badge key={b} tone="violet">
                  <Award className="h-2.5 w-2.5" aria-hidden="true" /> {b}
                </Badge>
              ))
            ) : (
              <span className="text-[12px] text-ink-faint">No badges yet</span>
            )}
          </div>
        </div>
      </Card>

      <DemoNote>
        Project ideas, example repository and demo links, impact numbers and badges are sample data
        for this prototype. No GitHub account is connected, and nothing here is verified by a third
        party.
      </DemoNote>

      {project && (
        <ProjectModal
          project={project}
          levels={levels}
          onClose={() => setSelected(null)}
          onUpdate={update}
          onStart={() => update(project.id, { status: "in-progress", badges: ["In progress"] }, `Started: ${project.title}`)}
          onShip={() =>
            update(
              project.id,
              { status: "shipped", badges: Array.from(new Set([...project.badges.filter((b) => b !== "In progress" && b !== "Planned"), "Shipped"])) },
              `Shipped: ${project.title}`,
            )
          }
          onPlan={() => update(project.id, { status: project.status === "idea" ? "planned" : project.status }, "Project added to portfolio")}
        />
      )}

      <NewProjectModal open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}

function ProjectCard({
  p,
  levels,
  onOpen,
  shipped = false,
}: {
  p: ProjectSeed;
  levels: Record<SkillId, number>;
  onOpen: () => void;
  shipped?: boolean;
}) {
  const meta = STATUS_META[p.status];
  const highlightBadge = p.badges.find((b) => b.toLowerCase() !== meta.label.toLowerCase());
  return (
    <li>
      <Card hover className="flex h-full flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                shipped
                  ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-300"
                  : "border-white/[0.08] bg-white/[0.03] text-ink-muted"
              }`}
            >
              {shipped ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <CircleDashed className="h-4 w-4" aria-hidden="true" />}
            </span>
            <div>
              <Badge tone={meta.tone}>{meta.label}</Badge>
            </div>
          </div>
          {highlightBadge && <Badge tone="violet">{highlightBadge}</Badge>}
        </div>

        <h3 className="mt-3 font-display text-[15px] font-semibold leading-snug text-ink">{p.title}</h3>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">{p.summary}</p>

        <div className="mt-3 flex flex-wrap gap-1">
          {p.skills.map((s) => (
            <Badge key={s} tone={levels[s] >= 3 ? "cyan" : "muted"}>
              {SKILL_LABELS[s]}
            </Badge>
          ))}
        </div>

        <div className="mt-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
          <div className="label-eyebrow mb-1">Impact</div>
          <p className="text-[11.5px] leading-relaxed text-ink-muted">{p.impact}</p>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4">
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-indigo-200 hover:text-indigo-100"
          >
            Open project <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          {p.repoLabel.includes("example") && (
            <span className="inline-flex items-center gap-1 text-[10px] text-ink-ghost">
              <Github className="h-3 w-3" aria-hidden="true" /> example link
            </span>
          )}
        </div>
      </Card>
    </li>
  );
}

function ProjectModal({
  project,
  levels,
  onClose,
  onStart,
  onShip,
  onPlan,
}: {
  project: ProjectSeed;
  levels: Record<SkillId, number>;
  onClose: () => void;
  onUpdate: (id: string, patch: Partial<ProjectSeed>, reason?: string) => void;
  onStart: () => void;
  onShip: () => void;
  onPlan: () => void;
}) {
  const [planState, setPlanState] = useState<"idle" | "loading" | "ready">("idle");
  const meta = STATUS_META[project.status];

  const generate = () => {
    setPlanState("loading");
    window.setTimeout(() => setPlanState("ready"), 900);
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={project.title}
      description={`${meta.label} · ${project.skills.length} skills demonstrated`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          {project.status === "idea" && (
            <Button variant="secondary" onClick={onPlan}>
              <Plus className="h-3.5 w-3.5" /> Add to portfolio
            </Button>
          )}
          {(project.status === "idea" || project.status === "planned") && (
            <Button variant="primary" onClick={onStart}>
              <Rocket className="h-3.5 w-3.5" /> Start building
            </Button>
          )}
          {project.status === "in-progress" && (
            <Button variant="primary" onClick={onShip}>
              <Check className="h-3.5 w-3.5" /> Mark as shipped
            </Button>
          )}
          {project.status === "shipped" && (
            <Badge tone="success">
              <CheckCircle2 className="h-3 w-3" /> In your vault
            </Badge>
          )}
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-[13px] leading-relaxed text-ink">{project.summary}</p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
            <div className="label-eyebrow mb-2">Skills demonstrated</div>
            <div className="space-y-1.5">
              {project.skills.map((s) => (
                <div key={s} className="flex items-center justify-between text-[12px]">
                  <span className="text-ink-muted">{SKILL_LABELS[s]}</span>
                  <span className="flex gap-0.5" aria-hidden="true">
                    {[1, 2, 3, 4].map((i) => (
                      <span key={i} className={`h-1.5 w-3 rounded-full ${i <= levels[s] ? "bg-cyan-400/70" : "bg-white/[0.08]"}`} />
                    ))}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
            <div className="label-eyebrow mb-2">Links</div>
            <div className="space-y-2 text-[12px]">
              <div className="flex items-center gap-2 text-ink-muted">
                <Github className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
                <span className="truncate">{project.repoLabel}</span>
              </div>
              <div className="flex items-center gap-2 text-ink-muted">
                <ExternalLink className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
                <span className="truncate">{project.demoLabel}</span>
              </div>
            </div>
            <p className="mt-2 text-[10.5px] leading-relaxed text-ink-ghost">
              Sample labels only — links are intentionally not clickable and no repository is
              connected.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
          <div className="label-eyebrow mb-1">Impact summary</div>
          <p className="text-[12.5px] leading-relaxed text-ink-muted">{project.impact}</p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <div className="label-eyebrow">Project plan</div>
            <Button size="sm" variant="ghost" onClick={generate} disabled={planState === "loading"}>
              {planState === "loading" ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" /> Generating…
                </>
              ) : (
                <>
                  <Wand2 className="h-3 w-3" /> Generate project plan
                </>
              )}
            </Button>
          </div>
          {planState === "idle" && (
            <p className="rounded-lg border border-dashed border-white/[0.1] px-3 py-4 text-center text-[12px] text-ink-faint">
              No plan generated yet. Use “Generate project plan” for a step-by-step build outline.
            </p>
          )}
          {planState === "loading" && (
            <div className="space-y-2" aria-live="polite">
              <div className="skeleton h-3 w-5/6" />
              <div className="skeleton h-3 w-4/6" />
              <div className="skeleton h-3 w-3/6" />
            </div>
          )}
          {planState === "ready" && (
            <ol className="space-y-2">
              {project.steps.map((s, i) => (
                <li key={s} className="flex gap-2.5 text-[12.5px] leading-relaxed text-ink-muted">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-indigo-400/20 bg-indigo-500/10 font-mono text-[10px] text-indigo-200">
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
          )}
          <p className="mt-2 text-[10.5px] text-ink-ghost">
            Plans are prewritten demo content; the “generation” is a simulated loading state.
          </p>
        </div>

        {project.status === "in-progress" && (
          <div>
            <div className="mb-1 flex justify-between text-[11px] text-ink-faint">
              <span>Build progress (demo)</span>
              <span className="font-mono">60%</span>
            </div>
            <ProgressBar value={60} tone="cyan" label="Project build progress" />
          </div>
        )}
      </div>
    </Modal>
  );
}

function NewProjectModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { dispatch, notify } = useCareer();
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [skills, setSkills] = useState<SkillId[]>(["react", "node"]);
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError("Give the project a title of at least 3 characters.");
      return;
    }
    if (summary.trim().length < 12) {
      setError("Add a one-sentence summary (at least 12 characters) so future-you remembers the goal.");
      return;
    }
    const project: ProjectSeed = {
      id: `p-custom-${Date.now().toString(36)}`,
      title: title.trim(),
      summary: summary.trim(),
      skills: skills.length ? skills : ["product"],
      status: "idea",
      impact: "New idea — define the outcome you want before building.",
      repoLabel: "No repository yet",
      demoLabel: "Not deployed",
      badges: ["New idea"],
      focus: ["productThinking"],
      steps: [
        "Write a one-paragraph problem statement and a measurable success signal.",
        "Build the smallest slice that tests the riskiest assumption.",
        "Add a README with setup steps, screenshots and what you learned.",
      ],
      custom: true,
    };
    dispatch({ type: "ADD_PROJECT", project });
    notify({ tone: "success", title: "Project idea added", description: `${project.title} is now in your Build & Showcase studio as an idea.` });
    setTitle("");
    setSummary("");
    setError("");
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New project idea"
      description="Start with a problem and an outcome — the plan can come later."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit}>
            <Plus className="h-3.5 w-3.5" /> Add to studio
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="np-title" className="mb-1.5 block text-[12.5px] font-medium text-ink">
            Project title
          </label>
          <input
            id="np-title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError("");
            }}
            placeholder="e.g. Campus mentor matching prototype"
            className="w-full rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 py-2.5 text-[13px] text-ink placeholder:text-ink-ghost focus:border-indigo-400/50 focus:outline-none"
            aria-invalid={Boolean(error) && title.trim().length < 3}
          />
        </div>
        <div>
          <label htmlFor="np-summary" className="mb-1.5 block text-[12.5px] font-medium text-ink">
            One-sentence summary
          </label>
          <textarea
            id="np-summary"
            value={summary}
            onChange={(e) => {
              setSummary(e.target.value);
              setError("");
            }}
            rows={3}
            placeholder="What problem does it solve, and for whom?"
            className="w-full resize-none rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 py-2.5 text-[13px] text-ink placeholder:text-ink-ghost focus:border-indigo-400/50 focus:outline-none"
          />
        </div>
        <div>
          <div className="mb-1.5 text-[12.5px] font-medium text-ink">Skills it will demonstrate</div>
          <div className="flex flex-wrap gap-1.5">
            {ALL_SKILLS.map((s) => {
              const active = skills.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSkills((prev) => (active ? prev.filter((x) => x !== s) : [...prev, s]))}
                  className={`rounded-lg border px-2.5 py-1 text-[11.5px] transition-colors ${
                    active
                      ? "border-indigo-400/40 bg-indigo-500/15 text-indigo-100"
                      : "border-white/[0.08] text-ink-muted hover:text-ink"
                  }`}
                >
                  {SKILL_LABELS[s]}
                </button>
              );
            })}
          </div>
        </div>
        {error && (
          <p role="alert" className="rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-200">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
