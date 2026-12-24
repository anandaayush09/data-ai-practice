import { c, r } from '../schema';
export default c({
  title: "Thresholds by cost",
  depth: "working",
  understand: {
    what: "Choosing the probability above which you act, from the costs of each kind of error.",
    why: "0.5 is a default, not a decision.",
    how: "With calibrated probabilities, act when p times benefit exceeds (1 - p) times cost, so threshold = cost_FP / (cost_FP + cost_FN). Or pick the threshold that minimises cost on validation data, within capacity.",
    when: "Any model that triggers an action.",
    alternatives: "Ranking and acting on the top N.",
    misleads: "A threshold tuned on the test set flatters. It goes stale when the class rate or costs change.",
    code: r`threshold = cost_fp / (cost_fp + cost_fn)`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `best_threshold(y, p, cost_fp, cost_fn)`: try every distinct value of `p` (predict positive when `p >= t`) and also 'flag nothing', returning `(t, cost)` with the lowest total cost.",
      starter: r`import numpy as np
def best_threshold(y, p, cost_fp, cost_fn):
    return 0.5, 0`,
      solution: r`import numpy as np
def best_threshold(y, p, cost_fp, cost_fn):
    options = list(np.unique(p)) + [np.inf]
    def cost(t):
        pred = p >= t
        return cost_fp * int((pred & (y == 0)).sum()) + cost_fn * int((~pred & (y == 1)).sum())
    t = min(options, key=cost)
    return float(t), cost(t)`,
      tests: r`import numpy as np
y = np.array([0, 0, 1, 1]); p = np.array([0.1, 0.4, 0.35, 0.8])
assert best_threshold(y, p, 1, 10) == (0.35, 1)
assert best_threshold(y, p, 10, 1) == (0.8, 1)` },
  ],
  interview: [{ q: "How do you pick a classification threshold?", weak: "0.5.",
    strong: "From costs and capacity: what a false alarm and a miss cost, and how many cases can be handled. I choose on validation data, check calibration, and revisit when rates change.",
    points: ["error costs", "capacity", "validation data"] }],
  apply: [["Banking", "Blocking a payment."], ["Healthcare", "Calling a patient back."], ["Recruiting", "Sending a profile for human review."]],
  cards: [["Cost-based threshold with calibrated probabilities?", "cost_FP / (cost_FP + cost_FN)."], ["When must it be revisited?", "When costs or class balance change."]],
  more: "Related: calibration.",
});
