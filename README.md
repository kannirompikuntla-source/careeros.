# CareerOS — interactive prototype

A client-side, dark-mode prototype of a student career-development workspace. It follows one
fictional demo profile — **Aarav Sharma**, third-year Computer Science student targeting
**Full-Stack AI Engineer**, starting **Career Readiness Score 78%** — through eight connected modules.

## Run

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production bundle in dist/
```

No environment variables, API keys or backend are required. Everything runs in the browser and
state is persisted in `localStorage` (key `careeros.state.v1`).

## Modules

| Route | Module | What it does |
| --- | --- | --- |
| `/discover` | Career Clarity Engine | Interest chips + hands-on slider rank six directions; "Set as North Star" updates the target role everywhere. |
| `/roadmap` | Milestone Timeline | Four phases, 15 milestones with dependencies, completion that moves the score. |
| `/learn` | Adaptive Micro-curriculum | Start/continue/complete modules, progress bars, AI Concept Explainer + quiz modals (RAG, RSC, prompting, system design). |
| `/build` | Proof-of-Work Studio | Project suggestions, detail modal with plan generation, portfolio vault, badges, custom project creation. |
| `/opportunities` | Opportunities Radar | Six sample listings, category/level filters, simulated fit, save + add-to-roadmap. |
| `/identity` | Resume & Portfolio | Live resume preview with editing, portfolio card, copy and Markdown download. |
| `/jobs` | Smart Match & Prep | Ranked sample roles, requirement vs evidence table, keyword-scored mock interview. |
| `/agent` | AI Career Agent | Context-aware, deterministic copilot with action chips and visible reasoning. |

A header **Simulate 30 days** control runs a scripted four-step progression; **Reset demo** restores
the original 78% state after confirmation.

## Scoring model

Readiness = roadmap milestones 50% + learning 20% + proof of work 20% + professional identity 10%.
Each completed item records a score event, shown in the header's score breakdown popover.

## Simulated functionality (explicit)

- All people, employers, roles, stipends, opportunities, deadlines, salary ranges, demand indices
  and fit/match percentages are sample data invented for the demo.
- The Career Agent and quiz feedback use deterministic local rules, not a live LLM.
- Project plans, "Add to portfolio", badges and the 30-day simulation only change local state.
- Links to repositories, demos and portfolio pages are example labels and are intentionally not
  clickable.
- The resume download is a plain-text `.md` file; ATS compatibility is an aim, not a guarantee.
- No GitHub, course provider, resume service or employer account is connected.

## API keys

None are used. If a real service is added later, keep its credential in a server-side environment
variable (see `.env.example`) and call it through a backend endpoint — never in client code or a
`VITE_*` variable.
