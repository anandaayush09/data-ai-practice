import { c, r } from '../schema';
export default c({
  title: "Scorecards, WoE and IV",
  depth: "working",
  types: ["risk"],
  level: { ai: 0 },
  understand: {
    what: "Features are binned, each bin replaced by its weight of evidence, and a logistic regression is turned into points. Information value summarises a feature's strength.",
    why: "Lenders need a model a person can read, audit and monitor.",
    how: "WoE = ln(share of goods in bin / share of bads in bin). IV is the sum of (share goods - share bads) times WoE. Keep bins sensible and monotonic.",
    when: "Credit risk and other regulated scoring.",
    alternatives: "Boosting with monotonic constraints and SHAP.",
    misleads: "A very high IV usually means leakage. Tiny bins give unstable values. Only accepted applicants have outcomes.",
    code: r`woe = ln(dist_good / dist_bad)
iv  = sum((dist_good - dist_bad) * woe)`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `woe_iv(bins)` where `bins` is a list of `(goods, bads)`. Return `(woe_list, iv)`.",
      starter: r`import numpy as np
def woe_iv(bins):
    return [0 for _ in bins], 0`,
      solution: r`import numpy as np
def woe_iv(bins):
    g = np.array([b[0] for b in bins], float)
    d = np.array([b[1] for b in bins], float)
    g, d = g / g.sum(), d / d.sum()
    woe = np.log(g / d)
    return woe.tolist(), float(((g - d) * woe).sum())`,
      tests: r`import numpy as np
w, iv = woe_iv([(50, 50), (50, 50)])
assert w == [0, 0] and iv == 0
w, iv = woe_iv([(80, 20), (20, 80)])
assert np.isclose(w[0], np.log(4)) and np.isclose(iv, 1.2 * np.log(4))` },
  ],
  interview: [{ q: "Why bin features and use WoE in a scorecard?", weak: "To make the model more accurate.",
    strong: "It makes a linear model handle non-linear effects and missing values as their own bin, gives readable points per bin, and lets me enforce sensible monotonic behaviour. IV helps screen features.",
    points: ["readable points", "non-linearity and missing", "monotonicity"] }],
  apply: [["Banking", "Application scorecards."], ["Banking", "Collections prioritisation."], ["E-commerce", "Cash-on-delivery risk."]],
  cards: [["WoE formula?", "ln(distribution of goods / distribution of bads)."], ["What does a huge IV suggest?", "Leakage."]],
  more: "Your Data Scientist guide: risk type.",
});
