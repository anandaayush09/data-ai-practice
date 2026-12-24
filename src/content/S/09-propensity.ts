import { c, r } from '../schema';
export default c({
  title: "Propensity scores",
  depth: "conceptual",
  level: { da: 0 },
  understand: {
    what: "The probability of receiving the treatment given pre-treatment features, used to match or weight.",
    why: "It collapses many variables into one number to balance on.",
    when: "Many confounders and a non-random treatment.",
    how: "Model treatment from covariates; weight treated by 1/p and untreated by 1/(1-p), or match on p; check overlap and balance.",
    misleads: "Scores near 0 or 1 give enormous weights and mean there is no comparable group. A very accurate treatment model is a warning, not a success.",
    code: r`weight = treated / p + (1 - treated) / (1 - p)`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `ipw_effect(y, t, p)`: the difference between the weighted mean outcome of treated (weights `1/p`) and untreated (weights `1/(1-p)`).",
      starter: r`import numpy as np
def ipw_effect(y, t, p):
    return y[t == 1].mean() - y[t == 0].mean()`,
      solution: r`import numpy as np
def ipw_effect(y, t, p):
    a, b = t == 1, t == 0
    return np.average(y[a], weights=1 / p[a]) - np.average(y[b], weights=1 / (1 - p[b]))`,
      tests: r`g = np.random.default_rng(2)
x = g.integers(0, 2, 20000)
p = np.where(x == 1, 0.8, 0.2)
t = (g.random(20000) < p).astype(int)
y = 2 * t + 5 * x + g.normal(0, 1, 20000)
assert abs(ipw_effect(y, t, p) - 2) < 0.15` },
  ],
  interview: [{ q: "What is a propensity score used for?", weak: "To predict who will buy.",
    strong: "It is the chance of being treated given the covariates. Matching or weighting on it balances those covariates so the groups can be compared, provided there is overlap and no important hidden confounder.",
    points: ["probability of treatment", "balance", "overlap"] }],
  cards: [["Inverse probability weight for a treated unit?", "1 / p."], ["What does poor overlap mean?", "Some units have no comparable counterpart."]],
  more: "Search: inverse probability of treatment weighting.",
});
