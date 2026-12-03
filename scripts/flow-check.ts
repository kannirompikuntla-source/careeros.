import { createInitialState, reducer } from "../src/store/CareerStore";
import { computeScore, rankJobs, computeSkillLevels, rankDirections } from "../src/lib/scoring";
import { JOBS, OPPORTUNITIES } from "../src/data/workspace";
import { agentRespond } from "../src/lib/agent";
import { milestoneView } from "../src/lib/roadmap";
import { MILESTONES } from "../src/data/roadmap";

let s = createInitialState();
const sc = (x = s) => computeScore(x).total;
console.log("initial:", sc(), "| events:", s.scoreEvents.length);
console.log("top directions:", rankDirections(s.selectedInterests, s.handsOn).slice(0,3).map(d=>`${d.direction.id} ${d.fit}`).join(", "));

// locked milestone should not complete
const locked = MILESTONES.find(m => milestoneView(s, m).status === "locked")!;
s = reducer(s, { type: "COMPLETE_MILESTONE", id: locked.id });
console.log("locked no-op:", sc() === 78, locked.id);

// available milestone
s = reducer(s, { type: "COMPLETE_MILESTONE", id: "ms-oss" });
console.log("after ms-oss:", sc(), "delta:", s.scoreEvents[0].delta);

// learning
s = reducer(s, { type: "COMPLETE_LEARNING", id: "lm-vector" });
console.log("after lm-vector:", sc(), s.scoreEvents[0].reason);

// project ship
s = reducer(s, { type: "UPDATE_PROJECT", id: "p-resume-rag", patch: { status: "shipped" } });
console.log("after ship:", sc(), s.scoreEvents[0].reason);

// agent: opportunity -> roadmap
let r = agentRespond(s, "roadmap-opportunity");
s = r.state;
console.log("agent opp:", s.roadmapOpportunities.map(o=>o.opportunityId), "| reply starts:", r.reply.slice(0,60));

// agent: backend project
r = agentRespond(s, "project-backend");
s = r.state;
console.log("agent project:", s.projects.map(p=>p.id).includes("p-ledger-api"));

// agent: fintech
r = agentRespond(s, "tailor-fintech");
s = r.state;
const ledger = rankJobs(JOBS, s).find(j=>j.job.id==="job-ledgerly")!;
console.log("fintech focus:", s.profileFocus, "| ledger match:", ledger.score);

// complete opportunity milestone
const cm = s.roadmapOpportunities[0];
s = reducer(s, { type: "COMPLETE_OPPORTUNITY_MILESTONE", id: cm.id });
console.log("after opp milestone:", sc(), s.scoreEvents[0].reason);

// job spread
console.log("jobs:", rankJobs(JOBS, s).map(j=>`${j.job.id} ${j.score}`).join(", "));
console.log("skills:", JSON.stringify(computeSkillLevels(s)).slice(0,160));

// chat routing
const chat = reducer(s, { type: "AGENT_CHAT", text: "why is my score so low?" });
const last = chat.agentMessages.slice(-2);
console.log("chat order:", last.map(m=>m.role).join(" -> "), "|", last[1].text.slice(0,50));

// reset
const reset = reducer(chat, { type: "RESET" });
console.log("reset:", sc(reset), reset.roadmapOpportunities.length, reset.profileFocus);
