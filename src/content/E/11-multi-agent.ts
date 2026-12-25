import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Multi-agent systems",
  depth: "conceptual",
  understand: {
    what: "Several agents with separate instructions and tools, coordinated by a supervisor or by handoffs.",
    why: "It can separate concerns and run independent research in parallel, and interviews ask when it is worth it.",
    how: "A supervisor delegates tasks and merges results. Each worker gets a narrow brief and its own context.",
    when: "Broad tasks with independent parts, or clearly different permissions.",
    misleads: "More agents multiply tokens, latency and places for information to be lost between them.",
    code: r`results = [research(topic) for topic in plan(question)]
answer = write(question, results)`,
  },
  practice: [{ kind: "choice", prompt: "Which are good reasons to split one agent into several?", options: ["Independent sub-tasks can run in parallel with separate context", "Some steps need permissions the others must not have", "Multiple agents are more modern", "Each step needs the full output and context of the step that came before it"], answer: [0, 1], why: "Tightly sequential work usually stays better in one agent." }],
  interview: [{ q: "Would you use a multi-agent design for a support bot?", weak: "Yes, one agent per department.",
    strong: "Not at first. A router with a few focused prompts and tools handles most support traffic and is easier to evaluate. I would split only if measurements show one prompt cannot cope, or a part needs different permissions.",
    points: ["start simple", "evidence before splitting", "permissions", "cost and handoff loss"] }],
  apply: [["Legal", "Parallel review of different contract sections."], ["E-commerce", "Catalogue, pricing and review research."], ["Developer tools", "One agent writes, another with read-only access reviews."]],
  cards: [["What does a supervisor do?", "Delegates tasks and combines results."], ["Main costs of multi-agent designs?", "Tokens, latency, lost context and harder debugging."]],
  more: "Anthropic: multi-agent research system.",
});
