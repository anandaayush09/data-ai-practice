import { c, r } from '../schema';
export default c({
  title: "Peeking",
  depth: "working",
  understand: {
    what: "Checking significance repeatedly and stopping at the first significant result.",
    why: "Each look is another chance for noise to cross the line, so false positives pile up.",
    how: "Fix the sample size and look once, or use a sequential method designed for several looks. Monitoring for harm is fine if the decision rule accounts for it.",
    when: "Whenever a dashboard shows live p-values.",
    alternatives: "Group sequential boundaries, always-valid p-values, Bayesian rules chosen in advance.",
    misleads: "A test stopped early at a peak usually reports a much bigger effect than the truth.",
    code: r`5 planned looks at p < 0.05 each gives a false positive rate near 14%, not 5%`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Simulate A/A tests. Write `false_positive_rate(looks, sims=4000, n=1000, seed=0)`: draw `n` standard normal values, look at `looks` equally spaced points, and count a false positive if `|mean * sqrt(k)| > 1.96` at **any** look. Return the share of simulations.",
      starter: r`import numpy as np
def false_positive_rate(looks, sims=4000, n=1000, seed=0):
    return 0.05`,
      solution: r`import numpy as np
def false_positive_rate(looks, sims=4000, n=1000, seed=0):
    x = np.random.default_rng(seed).standard_normal((sims, n))
    ks = np.arange(1, looks + 1) * (n // looks)
    z = np.cumsum(x, axis=1)[:, ks - 1] / np.sqrt(ks)
    return float((np.abs(z) > 1.96).any(axis=1).mean())`,
      tests: r`assert 0.035 < false_positive_rate(1) < 0.065
assert 0.11 < false_positive_rate(5) < 0.18
assert false_positive_rate(20) > false_positive_rate(5)` },
  ],
  interview: [{ q: "The test is significant on day 3 of 14. Do we stop?", weak: "Yes, it is significant.",
    strong: "No. Looking early and stopping inflates false positives and the effect size, and three days miss weekly patterns. Unless we planned sequential looks, we run to the planned size, watching only for harm.",
    points: ["inflated false positives", "exaggerated effect", "planned size"] }],
  apply: [["E-commerce", "A promotion test someone wants to end early."], ["Banking", "A limit-increase trial."], ["Travel", "A pricing display test."]],
  cards: [["What does peeking inflate?", "The false positive rate and the measured effect."], ["What allows valid early stopping?", "A sequential design chosen in advance."]],
  more: "Related: multiple testing.",
});
