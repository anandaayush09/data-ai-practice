import { c, r } from '../schema';
export default c({
  title: "Model routing",
  depth: "conceptual",
  understand: {
    what: "Sending each request to the cheapest model that can handle it.",
    why: "Most requests are easy; paying top price for all wastes money and time.",
    when: "Mixed difficulty at volume.",
    how: "Route by task type, rules or a small classifier; fall back to a stronger model when checks fail; evaluate each route.",
    alternatives: "One good model, which is simpler to run.",
    misleads: "A router that is wrong silently lowers quality for the hardest cases.",
    code: r`out = small(x); if not valid(out): out = large(x)`,
  },
  practice: [
    { kind: "python", prompt: "Write `route(x, small, large, ok)`: use `small`; if it raises or `ok(out)` is false, use `large`. Return `(output, used)`.",
      starter: r`def route(x, small, large, ok):
    return large(x), "large"`,
      solution: r`def route(x, small, large, ok):
    try:
        out = small(x)
        if ok(out):
            return out, "small"
    except Exception:
        pass
    return large(x), "large"`,
      tests: r`def boom(x): raise TimeoutError
assert route(1, lambda x: "a", lambda x: "b", bool) == ("a", "small")
assert route(1, lambda x: "", lambda x: "b", bool) == ("b", "large")
assert route(1, boom, lambda x: "b", bool) == ("b", "large")` },
  ],
  interview: [{ q: "How would you cut LLM cost without hurting quality?", weak: "Move everything to the smallest model.",
    strong: "Measure per task, send easy ones to a small model with checks and fallback, cache, trim context, and watch quality per route.",
    points: ["per-task evaluation", "fallback", "monitor by route"] }],
  cards: [["What makes escalation safe?", "A check that detects a bad small-model answer."], ["Also useful during provider outages?", "A fallback model."]],
  more: "AI Engineering: model gateway and router.",
});
