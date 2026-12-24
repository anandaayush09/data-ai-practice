import { d, r } from '../../schema';
export default d({
  teach: "Boosting builds models one after another, each correcting what the ones before got wrong. With shallow trees it is usually the strongest choice for tabular data.\n\n### The idea\nStart with a constant, such as the average. Compute the errors. Fit a small tree to them. Add a **fraction** of its prediction. Repeat. For other losses, each tree fits the negative gradient of the loss.\n\n### The settings that matter\n- **Learning rate**: how much of each tree is added. Smaller is usually better with more trees.\n- **Number of trees**: choose by **early stopping** on a validation set.\n- **Depth or leaves**: controls how many features can interact.\n- **Row and column sampling**, and penalties on leaf values, reduce overfitting.\n\n### Against a forest\nA forest grows deep trees independently to cut variance. Boosting grows shallow trees in sequence to cut bias. Boosting can overfit if it runs too long and is more sensitive to settings.\n\n### Libraries\nXGBoost, LightGBM and CatBoost add speed, missing-value handling and, in some, native categories.\n\n### In practice\nSpend effort on features and on a sound validation before tuning. Monotonic constraints can force a sensible direction, useful in lending.\n\nWatch the training and validation curves together. Both falling means more trees will help. Training falling while validation is flat or rising means the model is now learning noise, so stop earlier, make the trees shallower or use a smaller learning rate with more patience.\n\n### Common mistakes\n- Choosing the number of trees on the test set.\n- A high learning rate with many trees.\n- Random validation on time-ordered data.\n- Treating raw outputs as calibrated probabilities after heavy class weighting.",
  example: { kind: "python",
      code: r`x = [1, 2, 3, 4]
y = [10, 12, 30, 34]
pred = [sum(y) / len(y)] * len(y)
def stump(x, r):
    best = None
    for t in (1.5, 2.5, 3.5):
        l = [b for a, b in zip(x, r) if a < t]
        g = [b for a, b in zip(x, r) if a > t]
        ml, mg = sum(l) / len(l), sum(g) / len(g)
        err = sum((b - (ml if a < t else mg)) ** 2 for a, b in zip(x, r))
        if best is None or err < best[0]:
            best = (err, t, ml, mg)
    return best
for round_ in range(1, 4):
    residual = [b - p for b, p in zip(y, pred)]
    _, t, left, right = stump(x, residual)
    pred = [p + 0.5 * (left if a < t else right) for a, p in zip(x, pred)]
    print(round_, 'split', t, 'pred', [round(p, 1) for p in pred], 'mse', round(sum((b - p) ** 2 for b, p in zip(y, pred)) / 4, 1))`,
      output: "1 split 2.5 pred [16.2, 16.2, 26.8, 26.8] mse 30.1\n2 split 2.5 pred [13.6, 13.6, 29.4, 29.4] mse 9.4\n3 split 3.5 pred [12.9, 12.9, 28.6, 31.7] mse 4.0",
      steps: ["The start is the average of the target.", "Each round fits a one-split tree to the remaining errors.", "Half of its correction is added, the learning rate.", "The error falls every round; on new data it would eventually rise again."] },
  practice: [
    { kind: "choice", prompt: "Validation loss falls, then rises after 300 trees. What should you do?",
      options: ["Stop at about the 300th tree, using early stopping", "Add more trees until the training loss reaches zero", "Raise the learning rate so it converges sooner", "Move the validation rows into the training data"],
      answer: [0], why: "The rise marks the start of overfitting." },
    { kind: "python", prompt: "Write `best_round(losses, patience)`: the index of the best loss, stopping once `patience` rounds pass with no improvement.",
      starter: r`def best_round(losses, patience):
    return len(losses) - 1`,
      solution: r`def best_round(losses, patience):
    best = 0
    for i, v in enumerate(losses):
        if v < losses[best]:
            best = i
        elif i - best >= patience:
            break
    return best`,
      tests: r`assert best_round([5, 4, 3, 3.5, 3.6, 2], 2) == 2
assert best_round([5, 4, 3, 3.5, 2], 3) == 4
assert best_round([1], 1) == 0` },
    { kind: "python", prompt: "This boosted prediction adds every tree in full, ignoring the learning rate. Fix it.", bug: true,
      starter: r`def predict(base, trees, lr, x):
    out = base
    for tree in trees:
        out += tree(x)
    return out`,
      solution: r`def predict(base, trees, lr, x):
    out = base
    for tree in trees:
        out += lr * tree(x)
    return out`,
      tests: r`assert predict(10, [lambda x: x, lambda x: 2], 0.1, 4) == 10.6` },
  ],
  held: { kind: "python", prompt: "Write `residuals(y, pred)`, the values the next tree is fitted to under squared error.",
      starter: r`def residuals(y, pred):
    return pred`,
      solution: r`def residuals(y, pred):
    return [a - b for a, b in zip(y, pred)]`,
      tests: r`assert residuals([10, 5], [7, 8]) == [3, -3]
assert residuals([], []) == []` },
  interview: [
    { q: "How would you tune a gradient boosting model?",
      weak: "Try every parameter in a huge grid.",
      strong: "Fix a sound validation first, set a modest learning rate with early stopping, then tune depth or leaves, minimum leaf size, sampling and regularisation, comparing against a simple baseline.",
      points: ["validation first", "early stopping", "depth and sampling"],
      followups: [["Why lower the learning rate?", "Each step is more cautious, usually generalising better at the cost of more trees."], ["Training is slow.", "Fewer features, histogram-based splits, sampling, or a higher rate for exploration."], ["Scores differ between runs.", "Fix seeds and compare over folds, not one split."]] },
    { q: "Why are boosted trees popular for tabular data?",
      weak: "They are new.",
      strong: "They handle mixed scales, non-linearities and interactions with little preparation and missing values well.",
      points: ["little preprocessing", "interactions"] },
  ],
  checked: {"source": "Hands-On Machine Learning with Scikit-Learn and PyTorch, chapter 6, Ensemble Learning and Random Forests: boosting", "date": "24 December 2026"},
});
