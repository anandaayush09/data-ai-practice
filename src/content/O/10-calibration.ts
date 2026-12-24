import { c, r } from '../schema';
export default c({
  title: "Calibration",
  depth: "working",
  understand: {
    what: "A model is calibrated when cases given 0.7 happen about 70% of the time.",
    why: "Costs, pricing and thresholds rely on the probability, not only the ranking.",
    how: "Plot a reliability curve and compute the Brier score. Fix with Platt scaling or isotonic regression fitted on held-out data.",
    when: "Whenever the number itself is used.",
    alternatives: "If only ranking matters, AUC is enough.",
    misleads: "A high AUC says nothing about calibration. Oversampling or class weights distort probabilities.",
    code: r`CalibratedClassifierCV(model, method="isotonic", cv=5)`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `reliability(y, p, bins=5)`: for each non-empty equal-width bin of `p`, a tuple `(mean_p, observed_rate, count)`.",
      starter: r`import numpy as np
def reliability(y, p, bins=5):
    return []`,
      solution: r`import numpy as np
def reliability(y, p, bins=5):
    idx = np.minimum((p * bins).astype(int), bins - 1)
    return [(float(p[idx == i].mean()), float(y[idx == i].mean()), int((idx == i).sum()))
            for i in range(bins) if (idx == i).any()]`,
      tests: r`import numpy as np
r = reliability(np.array([0, 0, 1, 1, 1]), np.array([0.1, 0.1, 0.9, 1.0, 0.9]))
assert [x[1:] for x in r] == [(0.0, 2), (1.0, 3)]
assert abs(r[0][0] - 0.1) < 1e-9` },
  ],
  interview: [{ q: "A model says 0.9 but only 60% of those cases happen. What do you do?", weak: "Lower the threshold.",
    strong: "It is overconfident. I check the data matches production, then recalibrate on held-out data with isotonic or Platt scaling and verify with a reliability curve and Brier score.",
    points: ["overconfidence", "recalibrate on held-out", "verify"] }],
  apply: [["Banking", "Expected loss needs true probabilities."], ["Healthcare", "Risk shown to a clinician."], ["E-commerce", "Expected value of an offer."]],
  cards: [["Two recalibration methods?", "Platt scaling and isotonic regression."], ["Does AUC measure calibration?", "No."]],
  more: "scikit-learn: Probability calibration.",
});
