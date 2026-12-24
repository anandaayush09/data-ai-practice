import { c, r } from '../schema';
export default c({
  title: "Cost, latency and accuracy",
  depth: "working",
  understand: {
    what: "The trade-off between the three, decided by what the product needs.",
    why: "Every model or retrieval choice moves all three.",
    how: "Fix the minimum acceptable quality and latency, then pick the cheapest option that meets both, measured on your own cases.",
    when: "Choosing models, retrieval depth and agent steps.",
    misleads: "Benchmark scores are not your task; a cheap model that needs retries may cost more.",
  },
  practice: [
    { kind: "python", prompt: "Write `pick(models, min_quality, max_ms)`: each model is `(name, quality, ms, cost)`; return the cheapest name meeting both limits, or `None`.", 
      starter: r`def pick(models, min_quality, max_ms):
    return max(models, key=lambda m: m[1])[0]`,
      solution: r`def pick(models, min_quality, max_ms):
    ok = [m for m in models if m[1] >= min_quality and m[2] <= max_ms]
    return min(ok, key=lambda m: m[3])[0] if ok else None`,
      tests: r`m = [("big", 0.95, 4000, 10), ("mid", 0.9, 1500, 3), ("small", 0.7, 500, 1)]
assert pick(m, 0.85, 2000) == "mid"
assert pick(m, 0.99, 9000) is None
assert pick(m, 0.5, 9000) == "small"` },
  ],
  interview: [{ q: "How do you choose a model?", weak: "Take the best one.",
    strong: "Run candidates on my evaluation set; drop those below the quality bar or latency target; choose the cheapest left, and re-check when models change.",
    points: ["own evals", "constraints first", "cost per success"] }],
  apply: [["Banking", "Accuracy bar first for advice."], ["Education", "Cost per student."], ["Customer support", "Speed for simple intents."]],
  cards: [["What is cost per successful task?", "Spend divided by tasks done correctly."], ["What comes first: quality bar or price?", "The quality bar."]],
});
