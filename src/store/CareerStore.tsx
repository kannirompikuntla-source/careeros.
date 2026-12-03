import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { INITIAL_LEARNING, INITIAL_COMPLETE, MILESTONES } from "../data/roadmap";
import { INITIAL_PROFILE, INITIAL_PROJECTS } from "../data/workspace";
import { computeScore } from "../lib/scoring";
import { addOpportunityToRoadmap } from "../lib/opportunities";
import { agentRespond, type AgentActionKind } from "../lib/agent";
import type {
  AgentMessage,
  AppState,
  InterviewAttempt,
  ModuleId,
  ProjectSeed,
  ScoreBreakdown,
  Toast,
} from "../types";

const STORAGE_KEY = "careeros.state.v1";

export const uid = () => Math.random().toString(36).slice(2, 10);

export function createInitialState(): AppState {
  const milestones: AppState["milestones"] = {};
  MILESTONES.forEach((m) => {
    milestones[m.id] = { complete: INITIAL_COMPLETE.includes(m.id), at: Date.now() };
  });
  const learning: AppState["learning"] = {};
  Object.entries(INITIAL_LEARNING).forEach(([id, v]) => {
    learning[id] = { ...v };
  });

  return {
    version: 1,
    profile: { ...INITIAL_PROFILE, skills: [...INITIAL_PROFILE.skills] },
    targetRoleId: "fullstack-ai",
    profileFocus: null,
    selectedInterests: ["generativeAI", "systemDesign", "frontend", "productThinking"],
    handsOn: 72,
    milestones,
    learning,
    projects: INITIAL_PROJECTS.map((p) => ({ ...p, skills: [...p.skills], steps: [...p.steps] })),
    savedOpportunities: [],
    roadmapOpportunities: [],
    interviewAttempts: [],
    agentMessages: [
      {
        id: uid(),
        role: "agent",
        text: "Hi Aarav — I'm your Career Agent. I can see your roadmap, learning progress and portfolio. Pick a suggestion below, or ask me anything about your next step.",
        at: Date.now(),
        chips: ["What should I do next?", "Why is my score 78%?", "Suggest a project for my backend skills"],
      },
    ],
    scoreEvents: [
      {
        id: uid(),
        at: Date.now(),
        delta: 0,
        reason: "Baseline assessment from your current roadmap, learning and portfolio.",
        source: "discover",
      },
    ],
    identityTab: "resume",
    demoSimulated: false,
    jobAlert: null,
  };
}

export type Action =
  | { type: "RESET" }
  | { type: "TOGGLE_INTEREST"; id: AppState["selectedInterests"][number] }
  | { type: "SET_HANDS_ON"; value: number }
  | { type: "SET_TARGET"; id: AppState["targetRoleId"] }
  | { type: "COMPLETE_MILESTONE"; id: string }
  | { type: "UNCOMPLETE_MILESTONE"; id: string }
  | { type: "START_LEARNING"; id: string }
  | { type: "ADVANCE_LEARNING"; id: string }
  | { type: "COMPLETE_LEARNING"; id: string; quizPassed?: boolean }
  | { type: "ADD_PROJECT"; project: ProjectSeed }
  | { type: "UPDATE_PROJECT"; id: string; patch: Partial<ProjectSeed> }
  | { type: "SAVE_OPPORTUNITY"; id: string }
  | { type: "ADD_OPPORTUNITY_MILESTONE"; id: string }
  | { type: "COMPLETE_OPPORTUNITY_MILESTONE"; id: string }
  | { type: "UPDATE_PROFILE"; patch: Partial<AppState["profile"]> }
  | { type: "SET_IDENTITY_TAB"; tab: AppState["identityTab"] }
  | { type: "RECORD_INTERVIEW"; attempt: InterviewAttempt }
  | { type: "SET_JOB_ALERT"; id: string | null }
  | { type: "AGENT_ACTION"; kind: AgentActionKind }
  | { type: "AGENT_CHAT"; text: string }
  | { type: "DEMO_MARK" };

function pushMessage(messages: AgentMessage[], msg: AgentMessage) {
  return [...messages, msg].slice(-40);
}

function addEvent(
  prev: AppState,
  next: AppState,
  reason: string,
  source: ModuleId | "demo",
): AppState {
  const before = computeScore(prev).total;
  const after = computeScore(next).total;
  if (after === before) return next;
  return {
    ...next,
    scoreEvents: [
      { id: uid(), at: Date.now(), delta: after - before, reason, source },
      ...next.scoreEvents,
    ].slice(0, 12),
  };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "RESET":
      return createInitialState();

    case "TOGGLE_INTEREST": {
      const has = state.selectedInterests.includes(action.id);
      return {
        ...state,
        selectedInterests: has
          ? state.selectedInterests.filter((i) => i !== action.id)
          : [...state.selectedInterests, action.id].slice(-6),
      };
    }

    case "SET_HANDS_ON":
      return { ...state, handsOn: action.value };

    case "SET_TARGET":
      return { ...state, targetRoleId: action.id };

    case "COMPLETE_MILESTONE": {
      if (state.milestones[action.id]?.complete) return state;
      const m = MILESTONES.find((x) => x.id === action.id);
      if (!m) return state;
      const missing = m.deps.filter((d) => !state.milestones[d]?.complete);
      if (missing.length) return state;
      const next = {
        ...state,
        milestones: { ...state.milestones, [action.id]: { complete: true, at: Date.now() } },
      };
      return addEvent(state, next, `Completed milestone: ${m.title}`, "roadmap");
    }

    case "UNCOMPLETE_MILESTONE": {
      const m = MILESTONES.find((x) => x.id === action.id);
      if (!m || !state.milestones[action.id]?.complete) return state;
      const next = {
        ...state,
        milestones: { ...state.milestones, [action.id]: { complete: false, at: Date.now() } },
      };
      return addEvent(state, next, `Reopened milestone: ${m.title}`, "roadmap");
    }

    case "START_LEARNING": {
      const cur = state.learning[action.id];
      if (!cur || cur.status !== "not-started") return state;
      const next = {
        ...state,
        learning: {
          ...state.learning,
          [action.id]: { ...cur, status: "in-progress" as const, progress: 15 },
        },
      };
      return addEvent(state, next, "Started a learning module", "learn");
    }

    case "ADVANCE_LEARNING": {
      const cur = state.learning[action.id];
      if (!cur || cur.status !== "in-progress") return state;
      const progress = Math.min(90, cur.progress + 25);
      return {
        ...state,
        learning: { ...state.learning, [action.id]: { ...cur, progress } },
      };
    }

    case "COMPLETE_LEARNING": {
      const cur = state.learning[action.id];
      if (!cur || cur.status === "complete") return state;
      const next = {
        ...state,
        learning: {
          ...state.learning,
          [action.id]: {
            status: "complete" as const,
            progress: 100,
            quizPassed: action.quizPassed ?? cur.quizPassed,
          },
        },
      };
      return addEvent(state, next, "Completed a learning module", "learn");
    }

    case "ADD_PROJECT": {
      if (state.projects.some((p) => p.id === action.project.id)) return state;
      const next = { ...state, projects: [...state.projects, action.project] };
      return addEvent(state, next, `Added project to portfolio: ${action.project.title}`, "build");
    }

    case "UPDATE_PROJECT": {
      const project = state.projects.find((p) => p.id === action.id);
      if (!project) return state;
      const next = {
        ...state,
        projects: state.projects.map((p) => (p.id === action.id ? { ...p, ...action.patch } : p)),
      };
      if (action.patch.status && action.patch.status !== project.status) {
        const label =
          action.patch.status === "shipped"
            ? `Shipped project: ${project.title}`
            : `Updated project status: ${project.title}`;
        return addEvent(state, next, label, "build");
      }
      return next;
    }

    case "SAVE_OPPORTUNITY": {
      if (state.savedOpportunities.includes(action.id)) return state;
      return { ...state, savedOpportunities: [...state.savedOpportunities, action.id] };
    }

    case "ADD_OPPORTUNITY_MILESTONE": {
      return addOpportunityToRoadmap(state, action.id);
    }

    case "COMPLETE_OPPORTUNITY_MILESTONE": {
      const item = state.roadmapOpportunities.find((o) => o.id === action.id);
      if (!item || item.complete) return state;
      const next = {
        ...state,
        roadmapOpportunities: state.roadmapOpportunities.map((o) =>
          o.id === action.id ? { ...o, complete: true } : o,
        ),
      };
      return addEvent(state, next, `Completed opportunity milestone: ${item.title}`, "roadmap");
    }

    case "UPDATE_PROFILE": {
      const next = { ...state, profile: { ...state.profile, ...action.patch } };
      const identityChanged =
        action.patch.summary !== undefined || action.patch.skills !== undefined;
      return identityChanged
        ? addEvent(state, next, "Updated your professional profile", "identity")
        : next;
    }

    case "SET_IDENTITY_TAB":
      return { ...state, identityTab: action.tab };

    case "RECORD_INTERVIEW":
      return { ...state, interviewAttempts: [action.attempt, ...state.interviewAttempts] };

    case "SET_JOB_ALERT":
      return { ...state, jobAlert: action.id };

    case "DEMO_MARK":
      return { ...state, demoSimulated: true };

    case "AGENT_ACTION":
    case "AGENT_CHAT": {
      const kind: AgentActionKind =
        action.type === "AGENT_ACTION" ? action.kind : "chat";
      const text = action.type === "AGENT_CHAT" ? action.text : undefined;
      const result = agentRespond(state, kind, text);
      const userMsg: AgentMessage | null = text
        ? { id: uid(), role: "user", text, at: Date.now() }
        : null;
      const reply: AgentMessage = {
        id: uid(),
        role: "agent",
        text: result.reply,
        reasoning: result.reasoning,
        chips: result.chips,
        at: Date.now(),
      };
      let next: AppState = {
        ...result.state,
        agentMessages: text
          ? pushMessage(result.state.agentMessages, userMsg!)
          : result.state.agentMessages,
      };
      next = { ...next, agentMessages: pushMessage(next.agentMessages, reply) };
      if (result.scoreReason) {
        return addEvent(state, next, result.scoreReason, "agent");
      }
      return next;
    }

    default:
      return state;
  }
}

/* ------------------------------ demo run ------------------------------ */

export interface DemoRun {
  active: boolean;
  done: boolean;
  step: number;
  total: number;
  label: string;
}

const DEMO_STEPS: { label: string; action: Action }[] = [
  {
    label: "Week 1 · Completing 'Vector databases & retrieval quality'",
    action: { type: "COMPLETE_LEARNING", id: "lm-vector" },
  },
  {
    label: "Week 2 · Shipping 'Resume RAG evaluator' to your vault",
    action: { type: "UPDATE_PROJECT", id: "p-resume-rag", patch: { status: "shipped" } },
  },
  {
    label: "Week 3 · Landing your first open-source contribution",
    action: { type: "COMPLETE_MILESTONE", id: "ms-oss" },
  },
  {
    label: "Week 4 · Matching you with a new role",
    action: { type: "SET_JOB_ALERT", id: "job-nimbus" },
  },
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------ context ------------------------------ */

interface CareerContextValue {
  state: AppState;
  score: ScoreBreakdown;
  dispatch: React.Dispatch<Action>;
  toasts: Toast[];
  notify: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;
  demo: DemoRun;
  startSimulation: () => void;
  resetDemo: () => void;
  agentOpen: boolean;
  setAgentOpen: (v: boolean) => void;
}

const CareerContext = createContext<CareerContextValue | null>(null);

function loadState(): AppState {
  if (typeof window === "undefined") return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (parsed?.version !== 1 || !parsed.profile) return createInitialState();
    return parsed;
  } catch {
    return createInitialState();
  }
}

export function CareerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [agentOpen, setAgentOpen] = useState(false);
  const [demo, setDemo] = useState<DemoRun>({
    active: false,
    done: false,
    step: 0,
    total: DEMO_STEPS.length,
    label: "",
  });
  const running = useRef(false);

  const score = useMemo(() => computeScore(state), [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage may be unavailable; the prototype still works in memory */
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const notify = useCallback(
    (t: Omit<Toast, "id">) => {
      const id = uid();
      setToasts((prev) => [...prev.slice(-2), { ...t, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((x) => x.id !== id));
      }, 5200);
    },
    [],
  );

  const startSimulation = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    dispatch({ type: "DEMO_MARK" });
    setDemo({ active: true, done: false, step: 0, total: DEMO_STEPS.length, label: DEMO_STEPS[0].label });

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const delay = reduced ? 220 : 1150;

    for (let i = 0; i < DEMO_STEPS.length; i++) {
      setDemo({
        active: true,
        done: false,
        step: i,
        total: DEMO_STEPS.length,
        label: DEMO_STEPS[i].label,
      });
      await sleep(delay);
      dispatch(DEMO_STEPS[i].action);
    }

    setDemo({
      active: false,
      done: true,
      step: DEMO_STEPS.length,
      total: DEMO_STEPS.length,
      label: "Simulation complete",
    });
    running.current = false;
    notify({
      tone: "success",
      title: "30-day simulation complete",
      description:
        "Three milestones advanced and a new sample role appeared in Internships & Jobs. Nothing was sent to real employers.",
    });
  }, [notify]);

  const resetDemo = useCallback(() => {
    running.current = false;
    setDemo({ active: false, done: false, step: 0, total: DEMO_STEPS.length, label: "" });
    dispatch({ type: "RESET" });
    notify({
      tone: "info",
      title: "Demo reset",
      description: "Aarav's sample profile is back to its original state at 78% readiness.",
    });
  }, [notify]);

  const value: CareerContextValue = {
    state,
    score,
    dispatch,
    toasts,
    notify,
    dismissToast,
    demo,
    startSimulation,
    resetDemo,
    agentOpen,
    setAgentOpen,
  };

  return <CareerContext.Provider value={value}>{children}</CareerContext.Provider>;
}

export function useCareer() {
  const ctx = useContext(CareerContext);
  if (!ctx) throw new Error("useCareer must be used inside CareerProvider");
  return ctx;
}
