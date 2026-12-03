import { LEARNING_MODULES } from "../data/catalog";
import { MILESTONES } from "../data/roadmap";
import { OPPORTUNITIES } from "../data/workspace";
import { addOpportunityToRoadmap } from "./opportunities";
import { milestoneView, nextMilestone } from "./roadmap";
import { computeScore, directionById } from "./scoring";
import type { AppState, ProjectSeed } from "../types";

export type AgentActionKind =
  | "roadmap-opportunity"
  | "project-backend"
  | "tailor-fintech"
  | "next-step"
  | "explain-score"
  | "mock-interview"
  | "chat";

export interface AgentResult {
  state: AppState;
  reply: string;
  reasoning: string;
  chips: string[];
  scoreReason?: string;
}

const BASE_CHIPS = [
  "Adjust my roadmap for this opportunity",
  "Suggest a project for my backend skills",
  "Tailor my profile for fintech roles",
];

const CHIP_KINDS: Record<string, AgentActionKind> = {
  "Adjust my roadmap for this opportunity": "roadmap-opportunity",
  "Suggest a project for my backend skills": "project-backend",
  "Tailor my profile for fintech roles": "tailor-fintech",
  "What should I do next?": "next-step",
  "Explain my readiness score": "explain-score",
  "Start a mock interview": "mock-interview",
};

export function chipToKind(text: string): AgentActionKind {
  return CHIP_KINDS[text] ?? "chat";
}

const BACKEND_PROJECT: ProjectSeed = {
  id: "p-ledger-api",
  title: "Ledger API — audit-ready transaction service",
  summary:
    "A small Node + Postgres service with idempotent writes, an append-only audit log and contract tests, aimed at fintech-style review workflows.",
  skills: ["node", "sql", "testing", "security"],
  status: "planned",
  impact: "Planned: idempotency and audit trails are the two things fintech interviewers probe first.",
  repoLabel: "Planned — no repository yet",
  demoLabel: "Planned",
  badges: ["Agent suggested"],
  focus: ["backend", "security"],
  steps: [
    "Model accounts, transfers and an append-only audit table; write migrations first.",
    "Add idempotency keys and contract tests for duplicate submissions.",
    "Expose a read API for transaction history with cursor pagination.",
    "Write a short design note explaining the consistency trade-offs.",
  ],
  custom: true,
  directionId: "fullstack-ai",
};

function topLearning(state: AppState, focus: string[]) {
  return (
    LEARNING_MODULES.filter((m) => state.learning[m.id]?.status !== "complete").sort((a, b) => {
      const aF = a.focus.filter((f) => focus.includes(f)).length;
      const bF = b.focus.filter((f) => focus.includes(f)).length;
      return bF - aF;
    })[0] ?? LEARNING_MODULES[0]
  );
}

export function agentRespond(
  state: AppState,
  kind: AgentActionKind,
  text?: string,
): AgentResult {
  const direction = directionById(state.targetRoleId);
  const focus = direction.focuses as string[];

  if (kind === "chat" && text) {
    const t = text.toLowerCase();
    if (t.includes("score") || t.includes("78")) kind = "explain-score";
    else if (t.includes("fintech") || t.includes("tailor")) kind = "tailor-fintech";
    else if (t.includes("interview")) kind = "mock-interview";
    else if (t.includes("project") || t.includes("portfolio")) kind = "project-backend";
    else if (t.includes("roadmap") || t.includes("opportunit") || t.includes("hackathon"))
      kind = "roadmap-opportunity";
    else if (t.includes("next") || t.includes("what should")) kind = "next-step";
    else kind = "next-step";
  }

  switch (kind) {
    case "roadmap-opportunity": {
      const candidates = [...OPPORTUNITIES]
        .filter((o) => !state.roadmapOpportunities.some((r) => r.opportunityId === o.id))
        .sort((a, b) => {
          const aSaved = state.savedOpportunities.includes(a.id) ? 10 : 0;
          const bSaved = state.savedOpportunities.includes(b.id) ? 10 : 0;
          return b.fit + bSaved - (a.fit + aSaved);
        });
      if (!candidates.length) {
        return {
          state,
          reply:
            "Every opportunity in the radar is already on your roadmap. Finish one of those milestones before adding another — a focused week beats five half-started ones.",
          reasoning: "Checked saved opportunities against roadmap milestones; all were already linked.",
          chips: ["What should I do next?", "Suggest a project for my backend skills"],
        };
      }
      const op = candidates[0];
      const next = addOpportunityToRoadmap(state, op.id);
      return {
        state: next,
        reply: `Done — I added “${op.title}” to your roadmap under Real-World Proof as a 3-point milestone, and saved the listing. It fits because ${op.fitRationale
          .charAt(0)
          .toLowerCase()}${op.fitRationale.slice(1)} Suggested first step: block two evenings this week and read the ${op.level.toLowerCase()}-level brief.`,
        reasoning: `Ranked saved opportunities by simulated fit against your interests and target role (${direction.title}). This was the highest-scoring one you hadn't scheduled. The listing stays sample data — I did not register you for anything.`,
        chips: ["Show me the roadmap", "What should I do next?"],
      };
    }

    case "project-backend": {
      if (state.projects.some((p) => p.id === BACKEND_PROJECT.id)) {
        return {
          state,
          reply:
            "The Ledger API project is already in your Build & Showcase studio, planned but not started. I'd suggest writing the schema and audit table first — it makes the rest of the project a series of small wins.",
          reasoning: "Detected the suggested project already exists in the vault; avoiding a duplicate.",
          chips: ["What should I do next?", "Explain my readiness score"],
        };
      }
      const next = { ...state, projects: [...state.projects, BACKEND_PROJECT] };
      return {
        state: next,
        reply:
          "I added “Ledger API — audit-ready transaction service” to your Build & Showcase studio. It targets the backend and testing gaps in your skill map: idempotent writes, an append-only audit log and contract tests. Open it there to generate the step-by-step plan.",
        reasoning:
          "Your strongest gaps for backend roles are SQL depth and testing. This project exercises both while staying small enough to ship in 2–3 weeks.",
        chips: ["Adjust my roadmap for this opportunity", "What should I do next?"],
      };
    }

    case "tailor-fintech": {
      if (state.profileFocus === "fintech") {
        return {
          state,
          reply:
            "Your profile is already tailored for fintech: the summary leads with auditability and data-heavy tooling, and fintech-tagged roles get a small match bump. Nothing else to change right now.",
          reasoning: "profileFocus is already set to fintech; no duplicate edit applied.",
          chips: ["Start a mock interview", "What should I do next?"],
        };
      }
      const next = {
        ...state,
        profileFocus: "fintech" as const,
        profile: {
          ...state.profile,
          headline: "Third-year CS student · building audit-friendly AI tools for fintech",
          summary:
            "Computer Science undergraduate focused on AI-assisted tools where trust and auditability matter. I have shipped two AI web apps, including a retrieval system with citations, and I am looking for a fintech engineering internship where correctness is a feature.",
        },
      };
      return {
        state: next,
        reply:
          "I tailored your Professional Identity for fintech roles: the headline and summary now lead with auditability and citations, and the Ledgerly internship picks up a small match bump. You can edit or revert the wording in Professional Identity.",
        reasoning:
          "Fintech hiring values correctness, audit trails and data handling. Your RAG-with-citations project is the strongest existing evidence, so the summary now foregrounds it.",
        chips: ["Show me matched roles", "What should I do next?"],
      };
    }

    case "explain-score": {
      const breakdown = computeScore(state);
      const parts = breakdown.parts
        .map((p) => `${p.label.toLowerCase()} ${Math.round(p.value * 100)}% (${p.weight}% weight)`)
        .join(", ");
      return {
        state,
        reply: `Your readiness is ${breakdown.total}%. It is a weighted blend of ${parts}. The fastest safe gain is the next roadmap milestone — each one is worth about 2–4 points, and learning modules add about 2.`,
        reasoning:
          "Read the same score model the header uses; no external estimate is involved.",
        chips: ["What should I do next?", "Adjust my roadmap for this opportunity"],
      };
    }

    case "mock-interview": {
      return {
        state,
        reply:
          "Open Internships & Jobs and pick a role — every card has a “Launch AI mock interview” button with a role-specific question and a simulated rubric. I can't grade for real, but the feedback shows which rubric areas your answer covers.",
        reasoning: "Mock interviews are deterministic and simulated in this prototype.",
        chips: ["What should I do next?", "Suggest a project for my backend skills"],
      };
    }

    case "next-step":
    default: {
      const nm = nextMilestone(state);
      const lm = topLearning(state, focus);
      const missing = nm ? milestoneView(state, nm) : null;
      if (!nm) {
        return {
          state,
          reply:
            "Every roadmap milestone is complete — that is the end of this prototype path. In a real session, the next step would be an application sprint with tailored resumes per role.",
          reasoning: "No available milestones remain in the demo roadmap.",
          chips: ["Explain my readiness score", "Start a mock interview"],
        };
      }
      return {
        state,
        reply: `Your next best action is “${nm.title}” — ${nm.description} When you're done you'll have: ${nm.outcome}${
          missing?.status === "locked"
            ? " It is still locked, so finish its prerequisites first."
            : ""
        } Pair it with the learning module “${lm.title}” (${lm.minutes} min).`,
        reasoning: `Chose the first unlocked milestone in phase order, then matched a learning module that targets ${direction.shortTitle} skills.`,
        chips: ["Explain my readiness score", "Adjust my roadmap for this opportunity"],
      };
    }
  }
}

export const AGENT_CHIPS = BASE_CHIPS;
export const MILESTONE_COUNT = MILESTONES.length;
