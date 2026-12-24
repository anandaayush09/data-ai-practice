import { c, r } from '../schema';
export default c({
  title: "Latency budgets",
  depth: "working",
  understand: {
    what: "Splitting the target response time across the steps of a request.",
    why: "It shows where time may be spent and what to cut.",
    how: "Set the target at a percentile, measure each step, run independent steps in parallel, stream.",
    when: "Any interactive system.",
    misleads: "Averages hide the slow tail, and percentiles of steps do not add up exactly.",
  },
  practice: [
    { kind: "python", prompt: "Write `total_ms(stages)`: stages is a list; each item is a number (sequential step) or a list of numbers run in parallel.", 
      starter: r`def total_ms(stages):
    return 0`,
      solution: r`def total_ms(stages):
    return sum(max(s) if isinstance(s, list) else s for s in stages)`,
      tests: r`assert total_ms([50, [200, 350], 900]) == 1300
assert total_ms([]) == 0` },
  ],
  interview: [{ q: "A voice bot takes 4 seconds to reply. How do you fix it?", weak: "Use a faster model.",
    strong: "Measure each stage; stream speech recognition and synthesis, start retrieval early, parallelise, shorten prompts, use a smaller model where quality allows, and track p95.",
    points: ["measure per stage", "parallel and streaming", "percentiles"] }],
  apply: [["Voice agents", "Under a second to first sound."], ["E-commerce", "Search suggestions."], ["Developer tools", "Inline completion."]],
  cards: [["Which latency matters for streaming chat?", "Time to first token."], ["Cost of parallel steps?", "The slowest of them, not the sum."]],
});
