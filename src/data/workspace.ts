import type { Job, Opportunity, Profile, ProjectSeed } from "../types";

export const INITIAL_PROFILE: Profile = {
  name: "Aarav Sharma",
  headline: "Third-year CS student · building AI products end-to-end",
  location: "Bengaluru, India",
  email: "aarav.sharma@example.edu",
  phone: "+91 90000 00000",
  summary:
    "Computer Science undergraduate who likes turning messy problems into shipped products. I have built two AI-assisted web apps, deployed both, and I am looking for a full-stack AI engineering internship where I can own a feature from API to interface.",
  skills: ["TypeScript", "React", "Node.js", "PostgreSQL", "Python", "RAG pipelines", "Docker"],
  education: "B.Tech, Computer Science",
  university: "National Institute of Technology (demo university)",
  graduation: "Expected May 2028",
  experience: [
    {
      role: "Software Engineering Intern (summer, demo)",
      org: "Campus IT Services",
      period: "May – Jul 2026",
      detail: "Built an internal React dashboard that cut manual report preparation from 3 hours to 20 minutes.",
    },
    {
      role: "Technical Lead",
      org: "Coding Club, NIT (demo)",
      period: "2025 – present",
      detail: "Runs weekly build sessions and reviews pull requests for a 40-member club.",
    },
  ],
  links: [
    { label: "Portfolio", value: "aarav.demo/portfolio (example link)" },
    { label: "GitHub", value: "github.com/aarav-demo (example link)" },
    { label: "LinkedIn", value: "linkedin.com/in/aarav-demo (example link)" },
  ],
};

export const INITIAL_PROJECTS: ProjectSeed[] = [
  {
    id: "p-campusfind",
    title: "CampusFind — AI search for campus resources",
    summary:
      "Semantic search over 1,200 campus documents with citations, so students stop digging through PDFs.",
    skills: ["rag", "llm", "node", "react"],
    status: "shipped",
    impact: "Cut median answer time from ~6 minutes to under 40 seconds in a 25-student test.",
    repoLabel: "github.com/aarav-demo/campusfind (example)",
    demoLabel: "campusfind.demo (example)",
    badges: ["RAG Builder", "Deployed"],
    focus: ["generativeAI", "dataEng"],
    steps: [
      "Ingest and clean the document set, then chunk with overlap and store embeddings.",
      "Build a retrieval endpoint with reranking and citation IDs.",
      "Add an evaluation set of 40 questions and track answer faithfulness.",
    ],
  },
  {
    id: "p-studygraph",
    title: "StudyGraph — shared notes that link themselves",
    summary:
      "A collaborative note app that suggests links between related notes using embeddings and a small classifier.",
    skills: ["react", "typescript", "node", "sql"],
    status: "shipped",
    impact: "Used by 30 classmates during finals; 12% of suggested links were accepted and kept.",
    repoLabel: "github.com/aarav-demo/studygraph (example)",
    demoLabel: "studygraph.demo (example)",
    badges: ["Deployed", "Team project"],
    focus: ["frontend", "productThinking"],
    steps: [
      "Model notes, links and revisions in Postgres with a simple permissions table.",
      "Batch-embed notes and surface the top three suggested links per note.",
      "Ship a conflict-free editing flow with optimistic updates.",
    ],
  },
  {
    id: "p-agentops",
    title: "AgentOps — trace viewer for agent runs",
    summary:
      "A small dashboard that visualises multi-step agent traces: tool calls, latency and failure points.",
    skills: ["react", "node", "llm", "testing"],
    status: "shipped",
    impact: "Prototype shows 3 of 5 planned trace views; used to debug a 12-step agent workflow.",
    repoLabel: "github.com/aarav-demo/agentops (example)",
    demoLabel: "Not deployed yet",
    badges: ["Shipped v0.3", "Deployed"],
    focus: ["generativeAI", "frontend"],
    steps: [
      "Define a trace schema and log adapter for a simple agent loop.",
      "Render a timeline with expandable steps and token counts.",
      "Add regression checks for two known failure modes.",
    ],
  },
  {
    id: "p-resume-rag",
    title: "Resume RAG evaluator",
    summary:
      "Compares a resume against a job description and returns grounded suggestions with quotes from both.",
    skills: ["python", "rag", "vector-db", "product"],
    status: "in-progress",
    impact: "Early build: retrieval over resume sections works; evaluation set still being labelled.",
    repoLabel: "github.com/aarav-demo/resume-rag (example)",
    demoLabel: "Not deployed yet",
    badges: ["In progress"],
    focus: ["generativeAI", "productThinking"],
    steps: [
      "Build a small evaluation set of resume/JD pairs with human-labelled gaps.",
      "Implement retrieval over resume sections with a strict citation requirement.",
      "Ship a comparison view and measure precision on the evaluation set.",
    ],
  },
  {
    id: "p-fintech-lens",
    title: "Fintech Lens — spending insights",
    summary:
      "Categorises anonymised transaction data and explains month-over-month changes in plain language.",
    skills: ["python", "sql", "llm", "product"],
    status: "idea",
    impact: "Idea stage: exploring whether explanations build trust better than charts alone.",
    repoLabel: "Idea — no repository yet",
    demoLabel: "Idea",
    badges: ["Idea"],
    focus: ["dataEng", "productThinking"],
    steps: [
      "Create a synthetic transaction dataset with realistic category noise.",
      "Build a rules-plus-model categoriser and report accuracy.",
      "Add a narrative layer and test it with five users.",
    ],
  },
];

export const OPPORTUNITIES: Opportunity[] = [
  {
    id: "op-agents-hack",
    title: "AI Agents Hack Weekend",
    org: "OpenBuilders Collective (demo)",
    category: "Hackathon",
    level: "Intermediate",
    timing: "Sample listing · 48-hour event, next edition in Feb",
    description:
      "Build an agent that completes a real workflow in 48 hours. Mentors review architecture, not just demos.",
    fitRationale:
      "You already have RAG and API experience — a weekend agent build would turn that into a public artefact.",
    fit: 91,
    skills: ["llm", "rag", "node"],
  },
  {
    id: "op-vector-oss",
    title: "Good first issues: open-source vector search",
    org: "Vectorworks OSS (demo)",
    category: "Open source",
    level: "Intermediate",
    timing: "Sample listing · issues refreshed monthly",
    description:
      "A curated set of docs, test and SDK issues for contributors who know retrieval basics.",
    fitRationale:
      "Completes your open-source milestone and gives you review experience with a real maintainer.",
    fit: 86,
    skills: ["vector-db", "python", "testing"],
  },
  {
    id: "op-builder-grant",
    title: "Student Builder Micro-Grant",
    org: "Campus Ventures Fund (demo)",
    category: "Grant",
    level: "Beginner",
    timing: "Sample listing · rolling applications",
    description:
      "Small grants (sample: ₹50,000) for students shipping a public tool with a short impact report.",
    fitRationale:
      "Resume RAG evaluator is already scoped — a grant would fund compute and user testing.",
    fit: 78,
    skills: ["product", "rag"],
  },
  {
    id: "op-ai-fellowship",
    title: "AI Product Fellowship (cohort 4)",
    org: "Northstar Labs (demo)",
    category: "Fellowship",
    level: "Advanced",
    timing: "Sample listing · applications close in 6 weeks",
    description:
      "Twelve weeks of mentorship pairing engineers with product teams on applied AI features.",
    fitRationale:
      "A strong stretch goal once the portfolio case study is published — the application asks for one.",
    fit: 72,
    skills: ["llm", "product", "system-design"],
  },
  {
    id: "op-fintech-weekend",
    title: "FinTech Build Weekend",
    org: "Ledger Guild (demo)",
    category: "Hackathon",
    level: "Intermediate",
    timing: "Sample listing · 36-hour event, March",
    description:
      "Payments, fraud and personal-finance challenges judged by engineering leads from three fintechs.",
    fitRationale:
      "A good excuse to ship Fintech Lens and get feedback from people who hire for this domain.",
    fit: 69,
    skills: ["python", "sql", "product"],
  },
  {
    id: "op-docs-sprint",
    title: "Docs sprint: LLM evaluation toolkit",
    org: "EvalKit OSS (demo)",
    category: "Open source",
    level: "Beginner",
    timing: "Sample listing · two-week sprint",
    description:
      "Improve quickstart guides and example notebooks for an evaluation library. Pairing available.",
    fitRationale:
      "Low-risk way to make a first contribution and practise writing about evaluation clearly.",
    fit: 64,
    skills: ["testing", "llm", "python"],
  },
];

export const JOBS: Job[] = [
  {
    id: "job-nimbus",
    company: "Nimbus Labs (demo)",
    role: "Full-Stack AI Engineering Intern",
    type: "Internship",
    location: "Bengaluru · Hybrid",
    duration: "6 months · Summer 2027",
    stipend: "₹60,000 / month (sample)",
    family: "fullstack-ai",
    about:
      "Join a four-person product team building an AI research assistant. You would own features from API endpoint to interface.",
    required: [
      { skill: "typescript", level: 3 },
      { skill: "react", level: 3 },
      { skill: "node", level: 4 },
      { skill: "rag", level: 4 },
      { skill: "sql", level: 2 },
    ],
    question:
      "You are adding retrieval to a chat assistant and users report confident but wrong answers. Walk us through how you would diagnose and fix it.",
    rubric: [
      {
        label: "Problem framing",
        weight: 25,
        keywords: ["eval", "measure", "test", "baseline", "diagnose"],
      },
      {
        label: "Retrieval understanding",
        weight: 35,
        keywords: ["chunk", "retrieval", "rerank", "embedding", "context"],
      },
      {
        label: "Grounding & guardrails",
        weight: 25,
        keywords: ["citation", "ground", "abstain", "threshold", "prompt"],
      },
      {
        label: "Communication",
        weight: 15,
        keywords: ["trade-off", "first", "then", "impact", "user"],
      },
    ],
  },
  {
    id: "job-pixelforge",
    company: "Pixelforge (demo)",
    role: "Frontend Platform Intern",
    type: "Internship",
    location: "Remote (India)",
    duration: "3 months · Winter 2026",
    stipend: "₹45,000 / month (sample)",
    family: "devex",
    about:
      "Work on the design-system team that keeps a 40-engineer product consistent. TypeScript, React, and a lot of documentation.",
    required: [
      { skill: "typescript", level: 3 },
      { skill: "react", level: 3 },
      { skill: "testing", level: 3 },
      { skill: "product", level: 2 },
      { skill: "system-design", level: 2 },
    ],
    question:
      "A shared component is used in 60 places and needs a breaking change. How would you plan the migration?",
    rubric: [
      { label: "Migration planning", weight: 35, keywords: ["codemod", "deprecat", "migration", "version"] },
      { label: "Risk management", weight: 30, keywords: ["test", "rollback", "canary", "adopt"] },
      { label: "Communication", weight: 20, keywords: ["team", "doc", "announce", "guide"] },
      { label: "User impact", weight: 15, keywords: ["user", "visual", "regression", "accessib"] },
    ],
  },
  {
    id: "job-ledgerly",
    company: "Ledgerly (demo)",
    role: "Fintech Engineering Intern (AI)",
    type: "Internship",
    location: "Mumbai · On-site",
    duration: "6 months · Summer 2027",
    stipend: "₹55,000 / month (sample)",
    family: "fullstack-ai",
    tags: ["fintech"],
    about:
      "Build internal tools that help analysts review transactions faster, with an emphasis on auditability.",
    required: [
      { skill: "python", level: 3 },
      { skill: "sql", level: 3 },
      { skill: "llm", level: 2 },
      { skill: "testing", level: 3 },
      { skill: "product", level: 3 },
    ],
    question:
      "Design a system that flags unusual transactions for human review. What would you build first and why?",
    rubric: [
      { label: "Data thinking", weight: 30, keywords: ["data", "feature", "label", "baseline", "precision"] },
      { label: "Human-in-the-loop", weight: 30, keywords: ["review", "human", "explain", "audit", "false positive"] },
      { label: "Engineering trade-offs", weight: 25, keywords: ["latency", "batch", "scale", "trade-off", "simple"] },
      { label: "Clarity", weight: 15, keywords: ["first", "then", "risk", "impact"] },
    ],
  },
  {
    id: "job-orbital",
    company: "Orbital Data (demo)",
    role: "Data Platform Intern",
    type: "Internship",
    location: "Hyderabad · Hybrid",
    duration: "6 months · Summer 2027",
    stipend: "₹50,000 / month (sample)",
    family: "data-ai",
    about:
      "Help maintain ingestion pipelines that feed a recommendation team. SQL, Python and a healthy respect for data quality.",
    required: [
      { skill: "python", level: 4 },
      { skill: "sql", level: 3 },
      { skill: "cloud", level: 3 },
      { skill: "testing", level: 4 },
      { skill: "vector-db", level: 3 },
    ],
    question:
      "A nightly pipeline silently produces 4% fewer rows than expected. How do you find the cause?",
    rubric: [
      { label: "Debugging approach", weight: 35, keywords: ["log", "check", "compare", "sample", "reproduce"] },
      { label: "Data quality", weight: 30, keywords: ["schema", "validation", "null", "count", "alert"] },
      { label: "Prevention", weight: 20, keywords: ["monitor", "test", "contract", "alert"] },
      { label: "Communication", weight: 15, keywords: ["team", "impact", "document"] },
    ],
  },
  {
    id: "job-quanta",
    company: "Quanta Health AI (demo)",
    role: "ML Product Intern",
    type: "New grad",
    location: "Pune · Hybrid",
    duration: "Full-time · start mid-2027",
    stipend: "₹16–20 LPA (sample)",
    family: "ai-product",
    about:
      "Work with clinicians and engineers to prototype AI documentation tools, with heavy emphasis on evaluation.",
    required: [
      { skill: "llm", level: 3 },
      { skill: "python", level: 3 },
      { skill: "rag", level: 3 },
      { skill: "product", level: 3 },
      { skill: "testing", level: 2 },
    ],
    question:
      "How would you decide whether an AI summarisation feature is good enough to show to doctors?",
    rubric: [
      { label: "Evaluation design", weight: 35, keywords: ["eval", "rubric", "sample", "gold", "agreement"] },
      { label: "User context", weight: 30, keywords: ["clinician", "doctor", "workflow", "risk", "trust"] },
      { label: "Error handling", weight: 20, keywords: ["fail", "fallback", "review", "abstain"] },
      { label: "Iteration", weight: 15, keywords: ["iterate", "measure", "feedback", "baseline"] },
    ],
  },
  {
    id: "job-verdant",
    company: "Verdant Cloud (demo)",
    role: "Cloud & Developer Experience Intern",
    type: "Internship",
    location: "Remote (India)",
    duration: "4 months · Spring 2027",
    stipend: "₹40,000 / month (sample)",
    family: "ml-platform",
    about:
      "Improve internal deploy tooling and documentation so product teams can ship without a platform engineer.",
    required: [
      { skill: "cloud", level: 4 },
      { skill: "node", level: 4 },
      { skill: "testing", level: 4 },
      { skill: "system-design", level: 3 },
    ],
    question:
      "Deploys take 25 minutes and fail one in five times. Where would you look first?",
    rubric: [
      { label: "Bottleneck analysis", weight: 35, keywords: ["cache", "layer", "parallel", "build", "measure"] },
      { label: "Reliability", weight: 30, keywords: ["retry", "flaky", "test", "rollback", "log"] },
      { label: "Developer empathy", weight: 20, keywords: ["developer", "feedback", "doc", "clear"] },
      { label: "Prioritisation", weight: 15, keywords: ["first", "impact", "cheap", "trade-off"] },
    ],
  },
];
