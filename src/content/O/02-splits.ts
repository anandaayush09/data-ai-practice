import { c, r } from '../schema';
export default c({
  title: "Splits and validation",
  depth: "working",
  understand: {
    what: "Holding data back to estimate performance on unseen cases: train, validation and test, or cross-validation.",
    why: "A score on training data says how well the model memorised.",
    how: "Split the way it will be used: by time for forecasts, by group when one customer has many rows, stratified for rare classes. Touch the test set once.",
    when: "Every supervised model.",
    alternatives: "A live holdout or experiment for the final word.",
    misleads: "Random splits let the same person or future days appear in training. Tuning against the test set turns it into training data.",
    code: r`GroupKFold(n_splits=5).split(X, y, groups=customer_id)
TimeSeriesSplit(n_splits=5).split(X)`,
  },
  practice: [
    { kind: "python", bug: true, packages: ["scikit-learn", "numpy"], prompt: "Each customer has several rows. `folds(X, y, groups)` must never put one customer in both train and test. Fix it. Return a list of `(train_idx, test_idx)`.",
      starter: r`from sklearn.model_selection import KFold
def folds(X, y, groups):
    return list(KFold(n_splits=3, shuffle=True, random_state=0).split(X, y))`,
      solution: r`from sklearn.model_selection import GroupKFold
def folds(X, y, groups):
    return list(GroupKFold(n_splits=3).split(X, y, groups))`,
      tests: r`import numpy as np
X = np.zeros((30, 1)); y = np.arange(30) % 2; g = np.repeat(np.arange(10), 3)
f = folds(X, y, g)
assert len(f) == 3
for tr, te in f:
    assert not set(g[tr]) & set(g[te])` },
  ],
  interview: [{ q: "How would you validate a model that predicts next month's demand?", weak: "Random 80/20 split.",
    strong: "By time: train on the past, validate on the following period, and repeat by rolling the origin forward, with a gap if labels arrive late. A random split would leak the future.",
    points: ["time order", "rolling origin", "gap for label delay"] }],
  apply: [["Healthcare", "Group by patient."], ["Banking", "Split by application month."], ["Voice agents", "Group by caller."]],
  cards: [["When do you use group splits?", "When rows from the same entity are related."], ["How often is the test set used?", "Once, at the end."]],
  more: "scikit-learn: Cross-validation.",
});
