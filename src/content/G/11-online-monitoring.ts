import { c, r } from '../schema';
export default c({
  title: "Online monitoring",
  depth: "working",
  understand: {
    what: "Watching the live system: errors, latency, cost, refusal rate, feedback, and sampled quality checks.",
    why: "Users ask things your test set never contained.",
    how: "Track percentiles and rates with alerts, run cheap checks on every response and judges on a sample, and review failures weekly.",
    when: "Always in production.",
    alternatives: "Waiting for complaints.",
    misleads: "Few users press thumbs down; silence is not success. Average latency hides the slow tail.",
    code: r`alert if p95_latency > 4000 or error_rate > 0.02`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `alerts(latencies_ms, errors, p95_limit=4000, error_limit=0.02)` returning a list with `'latency'` and/or `'errors'`. `errors` is a list of booleans.",
      starter: r`import numpy as np
def alerts(latencies_ms, errors, p95_limit=4000, error_limit=0.02):
    return ['latency'] if np.mean(latencies_ms) > p95_limit else []`,
      solution: r`import numpy as np
def alerts(latencies_ms, errors, p95_limit=4000, error_limit=0.02):
    out = []
    if np.percentile(latencies_ms, 95) > p95_limit:
        out.append('latency')
    if sum(errors) / len(errors) > error_limit:
        out.append('errors')
    return out`,
      tests: r`assert alerts([500] * 90 + [9000] * 10, [False] * 100) == ['latency']
assert alerts([500] * 100, [True] * 3 + [False] * 97) == ['errors']
assert alerts([500] * 100, [False] * 100) == []` },
  ],
  interview: [{ q: "What do you monitor for an LLM feature?", weak: "Uptime.",
    strong: "Latency percentiles, errors and timeouts, tokens and cost, refusal and fallback rates, user signals such as retries and escalations, and sampled quality graded by checks and judges.",
    points: ["system metrics", "cost", "quality signals"] }],
  apply: [["Customer support", "Escalation rate after a release."], ["Travel", "Failed tool calls."], ["Banking", "Refusal spikes."]],
  cards: [["Why percentiles for latency?", "Averages hide slow requests."], ["Name an implicit feedback signal.", "A rephrased repeat question."]],
  more: "Designing Machine Learning Systems: monitoring.",
});
