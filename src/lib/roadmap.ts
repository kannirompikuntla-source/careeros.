import { MILESTONES } from "../data/roadmap";
import type { AppState, Milestone } from "../types";

export type MilestoneStatus = "complete" | "available" | "locked";

export interface MilestoneView {
  status: MilestoneStatus;
  missing: Milestone[];
}

export function milestoneView(state: AppState, m: Milestone): MilestoneView {
  if (state.milestones[m.id]?.complete) return { status: "complete", missing: [] };
  const missing = m.deps
    .map((id) => MILESTONES.find((x) => x.id === id))
    .filter((x): x is Milestone => Boolean(x) && !state.milestones[x!.id]?.complete);
  return { status: missing.length ? "locked" : "available", missing };
}

export function phaseProgress(state: AppState, phase: number) {
  const list = MILESTONES.filter((m) => m.phase === phase);
  const done = list.filter((m) => state.milestones[m.id]?.complete).length;
  return { done, total: list.length, pct: list.length ? Math.round((done / list.length) * 100) : 0 };
}

export function nextMilestone(state: AppState): Milestone | undefined {
  return MILESTONES.find((m) => milestoneView(state, m).status === "available");
}

export function isRelevant(m: Milestone, state: AppState, targetFocus: string[]): boolean {
  return m.focus.some((f) => targetFocus.includes(f)) || m.id in state.milestones;
}
