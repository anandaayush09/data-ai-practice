import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Probability rules",
  depth: "working",
  level: { da: 2 },
  understand: {
    what: "Probability runs from 0 to 1. P(A given B) is the chance of A among cases where B happened. Independent events satisfy P(A and B) = P(A) × P(B).",
    why: "Risk, funnels and tests are all conditional probabilities.",
    how: "The complement is often easiest: P(at least one) = 1 − P(none). P(A or B) = P(A) + P(B) − P(A and B).",
    when: "Chaining steps, estimating failure across many components, reading any conditional rate.",
    misleads: "P(A given B) is not P(B given A). Most fraud may happen at night while most night transactions are honest.",
    code: r`p_fail = 0.01
calls = 100
print(1 - (1 - p_fail) ** calls)  # about 0.63`,
  },
  practice: [{ kind: "python", prompt: "An agent run makes `steps` independent tool calls, each succeeding with probability `p`, and retries each failed call once. Write `run_success(p, steps)`: the chance the whole run succeeds.",
    starter: r`def run_success(p, steps):
    return p ** steps`,
    solution: r`def run_success(p, steps):
    per_step = 1 - (1 - p) ** 2
    return per_step ** steps`,
    tests: r`assert abs(run_success(0.9, 1) - 0.99) < 1e-12
assert abs(run_success(0.9, 10) - 0.99 ** 10) < 1e-12
assert run_success(1, 5) == 1` }],
  interview: [{ q: "Each step of a pipeline succeeds 95% of the time. What about a 10-step run?", weak: "Still about 95%.",
    strong: "If the steps are independent it is 0.95 to the power 10, about 60%. That is why long agent chains need retries, validation and fewer steps. I would also question independence, since one bad input can break several steps.",
    points: ["multiply for independence", "about 60%", "retries or fewer steps", "question independence"] }],
  apply: [["Developer tools", "Reliability of a multi-step agent."], ["Healthcare", "Chance a screening programme misses a case across two tests."], ["Logistics", "On-time probability of a multi-leg shipment."]],
  cards: [["P(at least one) equals what?", "1 minus P(none)."], ["When may you multiply probabilities?", "When the events are independent."]],
  more: "Any introductory probability chapter; Seeing Theory.",
});
