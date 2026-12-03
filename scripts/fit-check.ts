import { createInitialState } from "../src/store/CareerStore";
import { rankDirections } from "../src/lib/scoring";
const s = createInitialState();
console.log(rankDirections(s.selectedInterests, s.handsOn).map(f => `${f.direction.title}: ${f.fit}%`).join("\n"));
