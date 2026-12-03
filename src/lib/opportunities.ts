import { OPPORTUNITIES } from "../data/workspace";
import type { AppState, CustomMilestone } from "../types";

export const opportunityById = (id: string) => OPPORTUNITIES.find((o) => o.id === id);

export function addOpportunityToRoadmap(state: AppState, id: string): AppState {
  if (state.roadmapOpportunities.some((o) => o.opportunityId === id)) {
    return state;
  }
  const op = opportunityById(id);
  if (!op) return state;
  const item: CustomMilestone = {
    id: `cm-${op.id}`,
    opportunityId: op.id,
    title: `Prepare: ${op.title}`,
    description: `${op.description} Added from Opportunities as a personal milestone.`,
    points: 3,
    addedAt: Date.now(),
    complete: false,
  };
  return {
    ...state,
    roadmapOpportunities: [...state.roadmapOpportunities, item],
    savedOpportunities: Array.from(new Set([...state.savedOpportunities, id])),
  };
}
