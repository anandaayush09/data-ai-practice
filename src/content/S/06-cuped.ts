import { c, r } from '../schema';
export default c({
  title: "CUPED",
  depth: "conceptual",
  level: { da: 0 },
  understand: {
    what: "Using each user's pre-experiment behaviour to remove predictable variation from the outcome.",
    why: "Less noise means the same precision with fewer users or less time.",
    when: "When the metric before the test strongly predicts the metric during it.",
    how: "Adjust: y minus theta times (x minus mean x), with theta = cov(x, y) / var(x). Compare groups on the adjusted values.",
    alternatives: "Regression with the pre-period value as a covariate, stratification.",
    misleads: "The covariate must be measured before assignment; anything affected by the treatment biases the result. New users have no history.",
    code: r`theta = np.cov(x, y)[0, 1] / np.var(x, ddof=1)
y_adj = y - theta * (x - x.mean())`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `cuped(y, x)` returning the adjusted outcome.",
      starter: r`import numpy as np
def cuped(y, x):
    return y - x`,
      solution: r`import numpy as np
def cuped(y, x):
    theta = np.cov(x, y)[0, 1] / np.var(x, ddof=1)
    return y - theta * (x - x.mean())`,
      tests: r`g = np.random.default_rng(1)
x = g.normal(10, 3, 5000)
y = x + g.normal(0, 1, 5000)
a = cuped(y, x)
assert abs(a.mean() - y.mean()) < 1e-9
assert a.var() < 0.2 * y.var()` },
  ],
  interview: [{ q: "What does CUPED do?", weak: "It removes outliers.",
    strong: "It reduces variance using a pre-experiment covariate, leaving the expected difference unchanged because assignment is random and the covariate predates it. The gain depends on how correlated the covariate is.",
    points: ["variance reduction", "pre-period covariate", "no bias"] }],
  cards: [["When must the CUPED covariate be measured?", "Before assignment."], ["What does it reduce?", "Variance."]],
  more: "Search: CUPED, Deng et al. 2013.",
});
