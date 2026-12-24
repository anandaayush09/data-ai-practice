import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Cost and latency control",
  depth: "working",
  understand: {
    what: "Keeping spend and response time within limits: smaller models where they suffice, less context, caching and budgets.",
    why: "Agents repeat the context on every step, so cost grows faster than the number of steps.",
    how: "Measure tokens per step. Route easy work to a cheaper model, cache stable prefixes and repeated answers, trim history, run independent calls together and cap spend per request.",
    when: "Before launch, then from real usage.",
    misleads: "Price per token says little about price per solved task: a cheap model that needs more retries can cost more.",
    code: r`cost = in_tokens / 1e6 * price_in + out_tokens / 1e6 * price_out`,
  },
  practice: [{ kind: "python", prompt: "An agent re-sends the whole context each step. Step 1 sends `base` input tokens and each later step adds `added` more. Write `run_cost(steps, base, added, out, price_in, price_out)` with prices per million tokens and `out` output tokens per step.",
    starter: r`def run_cost(steps, base, added, out, price_in, price_out):
    return (steps * base * price_in + steps * out * price_out) / 1e6`,
    solution: r`def run_cost(steps, base, added, out, price_in, price_out):
    tokens_in = sum(base + added * i for i in range(steps))
    return (tokens_in * price_in + steps * out * price_out) / 1e6`,
    tests: r`assert abs(run_cost(1, 1000, 500, 100, 3, 15) - 0.0045) < 1e-12
assert abs(run_cost(10, 1000, 500, 100, 3, 15) - 0.1125) < 1e-12` }],
  interview: [{ q: "Your agent costs too much. What do you do?", weak: "Switch to the cheapest model.",
    strong: "Measure where tokens go. Usually context is re-sent: I trim and summarise, use prompt caching, shorten tool results, cut unnecessary steps and route simple cases to a small model. After each change I check quality on the evaluation set and compare cost per successful task.",
    points: ["measure first", "context and caching", "model routing", "check quality", "cost per success"] }],
  apply: [["E-commerce", "Cheap model for order status, stronger one for complaints."], ["Education", "Cache common explanations."], ["Voice agents", "Shorter context to reply faster."]],
  cards: [["Why does agent cost grow quickly with steps?", "The growing context is sent again each step."], ["Which metric matters for cost?", "Cost per successful task."]],
  more: "Provider docs on prompt caching and pricing.",
});
