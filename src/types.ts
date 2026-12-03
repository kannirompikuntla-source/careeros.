export type ModuleId =
  | "discover"
  | "roadmap"
  | "learn"
  | "build"
  | "opportunities"
  | "identity"
  | "jobs"
  | "agent";

export type InterestId =
  | "generativeAI"
  | "systemDesign"
  | "productThinking"
  | "frontend"
  | "backend"
  | "cloudInfra"
  | "dataEng"
  | "security";

export type SkillId =
  | "typescript"
  | "react"
  | "node"
  | "sql"
  | "llm"
  | "rag"
  | "system-design"
  | "cloud"
  | "testing"
  | "python"
  | "security"
  | "product"
  | "vector-db"
  | "dsa";

export type DirectionFamily =
  | "fullstack-ai"
  | "ml-platform"
  | "ai-product"
  | "data-ai"
  | "ai-security"
  | "devex";

export interface CareerDirection {
  id: DirectionFamily;
  title: string;
  shortTitle: string;
  tagline: string;
  icon: "Layers" | "ServerCog" | "Sparkles" | "Database" | "ShieldCheck" | "Wrench";
  weights: Record<InterestId, number>;
  handsOnBias: number;
  salarySample: string;
  demandSample: number;
  demandLabel: string;
  why: string;
  focuses: SkillId[];
}

export interface Milestone {
  id: string;
  phase: 0 | 1 | 2 | 3;
  title: string;
  description: string;
  outcome: string;
  skills: SkillId[];
  points: number;
  deps: string[];
  learningIds: string[];
  projectIds: string[];
  focus: InterestId[];
}

export interface Phase {
  id: string;
  title: string;
  subtitle: string;
  accent: "indigo" | "cyan" | "violet" | "success";
}

export type LearnStatus = "not-started" | "in-progress" | "complete";

export interface LearningModule {
  id: string;
  title: string;
  topic: string;
  minutes: number;
  outcome: string;
  skills: SkillId[];
  milestoneIds: string[];
  focus: InterestId[];
  level: "Foundation" | "Core" | "Applied";
  quizId?: string;
}

export type ProjectStatus = "idea" | "planned" | "in-progress" | "shipped";

export interface ProjectSeed {
  id: string;
  title: string;
  summary: string;
  skills: SkillId[];
  status: ProjectStatus;
  impact: string;
  repoLabel: string;
  demoLabel: string;
  badges: string[];
  focus: InterestId[];
  steps: string[];
  custom?: boolean;
  directionId?: DirectionFamily;
}

export type OpportunityCategory = "Hackathon" | "Open source" | "Grant" | "Fellowship";
export type SkillLevel = "Beginner" | "Intermediate" | "Advanced";

export interface Opportunity {
  id: string;
  title: string;
  org: string;
  category: OpportunityCategory;
  level: SkillLevel;
  timing: string;
  description: string;
  fitRationale: string;
  fit: number;
  skills: SkillId[];
}

export interface Job {
  id: string;
  company: string;
  role: string;
  type: "Internship" | "New grad";
  location: string;
  duration: string;
  stipend: string;
  family: DirectionFamily;
  about: string;
  tags?: string[];
  required: { skill: SkillId; level: number }[];
  question: string;
  rubric: { label: string; weight: number; keywords: string[] }[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface ConceptLesson {
  id: string;
  title: string;
  minutes: number;
  summary: string;
  points: string[];
  diagram?: string[];
  questions: QuizQuestion[];
}

export interface Profile {
  name: string;
  headline: string;
  location: string;
  email: string;
  phone: string;
  summary: string;
  skills: string[];
  education: string;
  university: string;
  graduation: string;
  experience: { role: string; org: string; period: string; detail: string }[];
  links: { label: string; value: string }[];
}

export interface ScoreEvent {
  id: string;
  at: number;
  delta: number;
  reason: string;
  source: ModuleId | "demo";
}

export interface AgentMessage {
  id: string;
  role: "agent" | "user";
  text: string;
  reasoning?: string;
  chips?: string[];
  at: number;
}

export interface CustomMilestone {
  id: string;
  opportunityId: string;
  title: string;
  description: string;
  points: number;
  addedAt: number;
  complete: boolean;
}

export interface Toast {
  id: string;
  title: string;
  description?: string;
  tone: "success" | "info" | "warning";
}

export interface InterviewAttempt {
  jobId: string;
  score: number;
  strengths: string[];
  improvements: string[];
  at: number;
}

export interface AppState {
  version: number;
  profile: Profile;
  targetRoleId: DirectionFamily;
  profileFocus: "fintech" | null;
  selectedInterests: InterestId[];
  handsOn: number;
  milestones: Record<string, { complete: boolean; at: number }>;
  learning: Record<string, { status: LearnStatus; progress: number; quizPassed: boolean }>;
  projects: ProjectSeed[];
  savedOpportunities: string[];
  roadmapOpportunities: CustomMilestone[];
  interviewAttempts: InterviewAttempt[];
  agentMessages: AgentMessage[];
  scoreEvents: ScoreEvent[];
  identityTab: "resume" | "portfolio";
  demoSimulated: boolean;
  jobAlert: string | null;
}

export interface ScoreBreakdown {
  total: number;
  parts: { id: string; label: string; value: number; weight: number; detail: string }[];
}
