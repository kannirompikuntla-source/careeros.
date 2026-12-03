import { createInitialState } from "../src/store/CareerStore";
import { computeScore, rankJobs } from "../src/lib/scoring";
import { JOBS } from "../src/data/workspace";
const s = createInitialState();
const b = computeScore(s);
console.log("TOTAL", b.total);
console.log(b.parts.map(p => `${p.label}: ${(p.value*100).toFixed(1)}% x ${p.weight} = ${(p.value*p.weight).toFixed(2)} [${p.detail}]`).join("\n"));
console.log(rankJobs(JOBS, s).map(j => `${j.job.company} ${j.score}`).join("\n"));
