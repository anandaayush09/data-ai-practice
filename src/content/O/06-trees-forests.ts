import { c, r } from '../schema';
export default c({
  title: "Trees and forests",
  depth: "working",
  understand: {
    what: "A decision tree splits data by questions. A random forest averages many trees built on resampled rows and random features.",
    why: "They capture interactions and non-linear effects with little preparation.",
    how: "Limit depth or leaf size for one tree. In a forest, more trees reduce variance and do not overfit by themselves.",
    when: "Tabular data with interactions; a robust baseline.",
    alternatives: "Gradient boosting usually scores higher with more tuning.",
    misleads: "An unrestricted tree memorises. Built-in feature importance favours features with many distinct values; use permutation importance.",
    code: r`RandomForestClassifier(n_estimators=300, min_samples_leaf=5)`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `gini(y)` for an array of 0/1 labels, and `split_gain(y, mask)`: parent impurity minus the weighted impurity of the two sides.",
      starter: r`import numpy as np
def gini(y):
    return 0.0
def split_gain(y, mask):
    return 0.0`,
      solution: r`import numpy as np
def gini(y):
    if len(y) == 0:
        return 0.0
    p = np.mean(y)
    return float(2 * p * (1 - p))
def split_gain(y, mask):
    l, r = y[mask], y[~mask]
    return gini(y) - (len(l) * gini(l) + len(r) * gini(r)) / len(y)`,
      tests: r`import numpy as np
y = np.array([0, 0, 1, 1])
assert gini(y) == 0.5 and gini(np.array([1, 1])) == 0
assert split_gain(y, np.array([True, True, False, False])) == 0.5
assert split_gain(y, np.array([True, False, True, False])) == 0` },
  ],
  interview: [{ q: "Why does a random forest overfit less than one tree?", weak: "Because it has more trees.",
    strong: "Each tree is trained on a bootstrap sample with random features, so their errors differ, and averaging them cancels much of the variance while keeping the low bias.",
    points: ["decorrelated trees", "averaging cuts variance"] }],
  apply: [["Manufacturing", "Predicting faults from sensors."], ["Customer support", "Routing tickets."], ["Banking", "Fraud screening."]],
  cards: [["What makes forest trees differ?", "Bootstrap rows and random feature subsets."], ["Fairer importance measure?", "Permutation importance."]],
  more: "Hands-On Machine Learning: decision trees and random forests.",
});
