import { DIRECTIONS, INTERESTS, LEARNING_MODULES } from "../data/catalog";
import { MILESTONES } from "../data/roadmap";
import type {
  AppState,
  CareerDirection,
  DirectionFamily,
  InterestId,
  Job,
  SkillId,
  ScoreBreakdown,
} from "../types";

const round = (n: number) => Math.round(n);

export const interestLabel = (id: InterestId) =>
  INTERESTS.find((i) => i.id === id)?.label ?? id;

export const directionById = (id: DirectionFamily) =>
  DIRECTIONS.find((d) => d.id === id) ?? DIRECTIONS[0];

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/* ------------------------------ career fit ------------------------------ */

export interface DirectionFit {
  direction: CareerDirection;
  fit: number;
  matched: InterestId[];
  weak: InterestId[];
  note: string;
}

export function computeFit(
  direction: CareerDirection,
  selected: InterestId[],
  handsOn: number,
): DirectionFit {
  // Absolute overlap: how much of what you picked is central to this role.
  // A role that leans into many of your picks scores higher than one that matches few.
  const raw = selected.reduce((sum, id) => sum + (direction.weights[id] ?? 0), 0);
  const base = raw * 2.8;
  const handsOnFactor = 1 + ((handsOn - 50) / 50) * 0.08 * direction.handsOnBias;
  const fit = round(clamp(base * handsOnFactor, 14, 97));

  const matched = [...selected]
    .filter((id) => (direction.weights[id] ?? 0) >= 6)
    .sort((a, b) => direction.weights[b] - direction.weights[a]);
  const weak = selected.filter((id) => (direction.weights[id] ?? 0) < 6);

  let note = direction.why;
  if (matched.length) {
    note += ` Your picks (${matched.map(interestLabel).join(", ")}) are central here.`;
  }
  if (weak.length) {
    note += ` Less central here: ${weak.map(interestLabel).join(", ")}.`;
  }

  return { direction, fit, matched, weak, note };
}

export function rankDirections(
  selected: InterestId[],
  handsOn: number,
): DirectionFit[] {
  return DIRECTIONS.map((d) => computeFit(d, selected, handsOn)).sort((a, b) => b.fit - a.fit);
}

/* ------------------------------ skills ------------------------------ */

export type SkillLevels = Record<SkillId, number>;

export const SKILL_LABELS: Record<SkillId, string> = {
  typescript: "TypeScript",
  react: "React",
  node: "Node.js",
  sql: "SQL & data modeling",
  llm: "LLM & prompting",
  rag: "RAG pipelines",
  "system-design": "System design",
  cloud: "Cloud & deployment",
  testing: "Testing & CI",
  python: "Python",
  security: "Security fundamentals",
  product: "Product thinking",
  "vector-db": "Vector databases",
  dsa: "Data structures & algorithms",
};

export function computeSkillLevels(state: AppState): SkillLevels {
  const levels = {} as SkillLevels;
  (Object.keys(SKILL_LABELS) as SkillId[]).forEach((s) => (levels[s] = 0));

  for (const m of LEARNING_MODULES) {
    const st = state.learning[m.id];
    if (!st) continue;
    const gain = st.status === "complete" ? 1 : 0;
    m.skills.forEach((s) => (levels[s] = Math.min(4, levels[s] + gain)));
  }

  for (const p of state.projects) {
    const gain = p.status === "shipped" ? 1 : p.status === "in-progress" ? 0 : 0;
    p.skills.forEach((s) => (levels[s] = Math.min(4, levels[s] + gain)));
  }

  for (const m of MILESTONES) {
    if (state.milestones[m.id]?.complete) {
      m.skills.forEach((s) => (levels[s] = Math.min(4, levels[s] + 1)));
    }
  }

  return levels;
}

export const levelLabel = (n: number) =>
  n >= 4 ? "Strong" : n === 3 ? "Solid" : n === 2 ? "Working" : n === 1 ? "Foundational" : "Not yet";

/* ------------------------------ readiness score ------------------------------ */

export const SCORE_WEIGHTS = { roadmap: 50, learning: 20, projects: 20, identity: 10 };

export function computeScore(state: AppState): ScoreBreakdown {
  // The denominator is the core roadmap only. Extra opportunity milestones can add
  // credit when completed, but adding one never drags the score down.
  const totalPoints = MILESTONES.reduce((s, m) => s + m.points, 0);
  const earned =
    MILESTONES.filter((m) => state.milestones[m.id]?.complete).reduce((s, m) => s + m.points, 0) +
    state.roadmapOpportunities.filter((o) => o.complete).reduce((s, o) => s + o.points, 0);
  const roadmapFrac = totalPoints ? Math.min(1, earned / totalPoints) : 0;

  const learningVals = LEARNING_MODULES.map((m) => {
    const st = state.learning[m.id];
    if (!st) return 0;
    return st.status === "complete" ? 1 : st.status === "in-progress" ? 0.5 : 0;
  }) as number[];
  const learningFrac = learningVals.reduce((a, b) => a + b, 0) / LEARNING_MODULES.length;

  const projectCredit: Record<string, number> = {
    shipped: 1,
    "in-progress": 0.6,
    planned: 0.25,
    idea: 0.1,
  };
  const projectFrac = state.projects.length
    ? state.projects.reduce((s, p) => s + (projectCredit[p.status] ?? 0), 0) / state.projects.length
    : 0;

  const checks = [
    state.profile.summary.trim().length >= 80,
    state.profile.skills.length >= 6,
    Boolean(state.profile.education && state.profile.graduation),
    state.profile.experience.length >= 1,
    state.profile.links.length >= 2,
  ];
  const identityFrac = checks.filter(Boolean).length / checks.length;

  const parts = [
    {
      id: "roadmap",
      label: "Roadmap milestones",
      value: roadmapFrac,
      weight: SCORE_WEIGHTS.roadmap,
      detail: `${MILESTONES.filter((m) => state.milestones[m.id]?.complete).length + state.roadmapOpportunities.filter((o) => o.complete).length} of ${
        MILESTONES.length + state.roadmapOpportunities.length
      } milestones complete`,
    },
    {
      id: "learning",
      label: "Learning progress",
      value: learningFrac,
      weight: SCORE_WEIGHTS.learning,
      detail: `${LEARNING_MODULES.filter((m) => state.learning[m.id]?.status === "complete").length} modules complete, ${
        LEARNING_MODULES.filter((m) => state.learning[m.id]?.status === "in-progress").length
      } in progress`,
    },
    {
      id: "projects",
      label: "Proof of work",
      value: projectFrac,
      weight: SCORE_WEIGHTS.projects,
      detail: `${state.projects.filter((p) => p.status === "shipped").length} projects shipped of ${state.projects.length}`,
    },
    {
      id: "identity",
      label: "Professional identity",
      value: identityFrac,
      weight: SCORE_WEIGHTS.identity,
      detail: `${checks.filter(Boolean).length} of ${checks.length} profile checks complete`,
    },
  ];

  const total = round(parts.reduce((s, p) => s + p.value * p.weight, 0));
  return { total, parts };
}

export function scoreBand(total: number) {
  if (total >= 85) return { label: "Interview-ready", tone: "success" as const };
  if (total >= 70) return { label: "Building momentum", tone: "indigo" as const };
  if (total >= 50) return { label: "Getting started", tone: "warning" as const };
  return { label: "Early stage", tone: "muted" as const };
}

/* ------------------------------ jobs ------------------------------ */

export interface JobMatch {
  job: Job;
  score: number;
  strengths: { skill: SkillId; level: number; required: number }[];
  gaps: { skill: SkillId; level: number; required: number }[];
}

export function computeJobMatch(job: Job, levels: SkillLevels, state: AppState): JobMatch {
  const requiredTotal = job.required.reduce((s, r) => s + r.level, 0);
  const matched = job.required.reduce((s, r) => s + Math.min(levels[r.skill] ?? 0, r.level), 0);
  let score = requiredTotal ? (matched / requiredTotal) * 100 : 0;

  if (job.family === state.targetRoleId) score += 6;
  if (state.profileFocus && job.tags?.includes(state.profileFocus)) score += 5;

  const strengths = job.required.filter((r) => (levels[r.skill] ?? 0) >= r.level);
  const gaps = job.required.filter((r) => (levels[r.skill] ?? 0) < r.level);
  const withRequired = (r: { skill: SkillId; level: number }) => ({
    skill: r.skill,
    level: levels[r.skill] ?? 0,
    required: r.level,
  });

  return {
    job,
    score: round(clamp(score, 22, 95)),
    strengths: strengths.map(withRequired),
    gaps: gaps.map(withRequired),
  };
}

export function rankJobs(jobs: Job[], state: AppState): JobMatch[] {
  const levels = computeSkillLevels(state);
  return jobs
    .map((j) => computeJobMatch(j, levels, state))
    .sort((a, b) => b.score - a.score);
}
