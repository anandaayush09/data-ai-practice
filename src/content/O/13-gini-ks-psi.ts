import { c, r } from '../schema';
export default c({
  title: "Gini, KS and PSI",
  depth: "working",
  types: ["risk"],
  level: { ai: 1 },
  understand: {
    what: "Gini = 2 x AUC - 1, the ranking power. KS is the largest gap between cumulative good and bad score distributions. PSI measures how much a distribution has shifted.",
    why: "They are how risk models are judged and monitored.",
    how: "PSI: bin with the development data, compare shares, sum (new - old) x ln(new / old). Common rules of thumb: under 0.1 stable, above 0.25 investigate.",
    when: "Model validation and monthly monitoring.",
    alternatives: "AUC, statistical tests of distribution shift.",
    misleads: "PSI thresholds are conventions, not laws. A stable input distribution does not prove the model still predicts well.",
    code: r`psi = sum((actual% - expected%) * ln(actual% / expected%))`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `psi(expected, actual)` from two lists of bin counts.",
      starter: r`import numpy as np
def psi(expected, actual):
    return 0.0`,
      solution: r`import numpy as np
def psi(expected, actual):
    e = np.array(expected, float); a = np.array(actual, float)
    e, a = e / e.sum(), a / a.sum()
    return float(((a - e) * np.log(a / e)).sum())`,
      tests: r`assert psi([10, 20, 70], [100, 200, 700]) == 0
assert 0.1 < psi([50, 50], [30, 70]) < 0.2
assert psi([50, 50], [10, 90]) > 0.25` },
  ],
  interview: [{ q: "PSI of the score is 0.3 this month. What do you do?", weak: "Retrain immediately.",
    strong: "Find what shifted: check the data pipeline first, then which features and segments moved, and whether outcomes or early delinquency changed. Retraining is one response, after understanding the cause.",
    points: ["investigate cause", "data check", "performance, not only drift"] }],
  apply: [["Banking", "Monthly scorecard monitoring."], ["E-commerce", "Drift in buyer mix."], ["Healthcare", "A new hospital sending different patients."]],
  cards: [["Gini from AUC?", "2 x AUC - 1."], ["What does KS measure?", "The maximum separation between the two cumulative distributions."]],
  more: "Your Data Scientist guide: model monitoring.",
});
