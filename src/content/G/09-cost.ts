import { c, r } from '../schema';
export default c({
  title: "Cost monitoring",
  depth: "working",
  understand: {
    what: "Tracking tokens and money per request, feature and customer, with limits and alerts.",
    why: "Costs grow with usage and with silent changes such as longer context or retry loops.",
    how: "Record input and output tokens and model per call, price them from a table, group by feature, alert on jumps, cap agent steps and retries.",
    when: "From launch.",
    alternatives: "The provider's dashboard, which lacks your own dimensions.",
    misleads: "An average hides a few very expensive requests. Cost per request can fall while cost per solved task rises.",
    code: r`cost = in_tok/1e6*price_in + out_tok/1e6*price_out`,
  },
  practice: [
    { kind: "python", prompt: "Write `by_feature(calls, prices)`: each call is `(feature, model, in_tokens, out_tokens)`; `prices[model] = (in_per_million, out_per_million)`. Return `{feature: cost}`.",
      starter: r`def by_feature(calls, prices):
    return {}`,
      solution: r`def by_feature(calls, prices):
    out = {}
    for f, m, i, o in calls:
        pi, po = prices[m]
        out[f] = out.get(f, 0) + i / 1e6 * pi + o / 1e6 * po
    return out`,
      tests: r`p = {"s": (1.0, 5.0), "l": (10.0, 50.0)}
r = by_feature([("chat", "s", 1_000_000, 200_000), ("chat", "s", 0, 200_000), ("search", "l", 100_000, 0)], p)
assert r == {"chat": 3.0, "search": 1.0}` },
  ],
  interview: [{ q: "Your LLM bill doubled. What do you do?", weak: "Switch to a cheaper model.",
    strong: "Break it down by feature, model and tokens to find what changed: traffic, context length, retries or loops. Then fix that: trim context, cache, route easy cases to a smaller model, and check quality on the eval set.",
    points: ["attribute first", "targeted fix", "check quality"] }],
  apply: [["E-commerce", "Cost per assisted order."], ["Developer tools", "Per-user limits."], ["Voice agents", "Cost per call minute."]],
  cards: [["Better than cost per request?", "Cost per successful task."], ["What stops a runaway agent?", "Step and budget limits."]],
  more: "AI Engineering: model selection and cost.",
});
