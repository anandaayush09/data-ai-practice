import { c } from '../schema';
export default c({
  title: "Agent patterns at scale",
  depth: "conceptual",
  understand: {
    what: "Choosing between a fixed chain, routing, parallel calls, an orchestrator with workers, or a free agent loop.",
    why: "More autonomy means more cost, variance and failure paths.",
    how: "Use the simplest pattern that solves it, bound steps and spend, make tools idempotent, checkpoint state.",
    when: "When one call is not enough.",
    misleads: "A demo that works once says little about thousands of runs.",
  },
  interview: [{ q: "When would you not use an agent?", weak: "Agents are always better.",
    strong: "When the steps are known: a chain is cheaper, faster and testable. Agents are for tasks where the path depends on what is found.",
    points: ["known path means chain", "limits for agents"] }],
  cards: [["Simplest pattern for known steps?", "A chain."], ["What bounds an agent?", "Step, time and spend limits."]],
  more: "Anthropic: Building effective agents.",
});
