import { c, r } from '../schema';
export default c({
  title: "Gradient boosting",
  depth: "working",
  understand: {
    what: "Adding small trees one at a time, each correcting the errors of the ones before. XGBoost and LightGBM are fast implementations.",
    why: "Often the strongest model on tabular data.",
    how: "Use a small learning rate with early stopping on a validation set, shallow trees or few leaves, and regularisation.",
    when: "Tabular prediction where accuracy matters.",
    alternatives: "Random forest for less tuning; linear for explainability.",
    misleads: "Without early stopping it keeps fitting noise. Its probabilities may need calibration, especially after class weighting.",
    code: r`m = lgb.train({"objective": "binary", "learning_rate": 0.05, "num_leaves": 31},
              train, 2000, valid_sets=[valid], callbacks=[lgb.early_stopping(50)])`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Boosting by hand for squared error: write `boost(x, y, rounds, lr)` using one-split stumps on `x`, returning predictions on `x`. Each round fits a stump to the residuals.",
      starter: r`import numpy as np
def boost(x, y, rounds, lr):
    return np.full(len(y), y.mean())`,
      solution: r`import numpy as np
def boost(x, y, rounds, lr):
    pred = np.full(len(y), y.mean())
    for _ in range(rounds):
        res = y - pred
        best = None
        for t in np.unique(x)[:-1]:
            left = x <= t
            fit = np.where(left, res[left].mean(), res[~left].mean())
            err = ((res - fit) ** 2).sum()
            if best is None or err < best[0]:
                best = (err, fit)
        pred = pred + lr * best[1]
    return pred`,
      tests: r`import numpy as np
x = np.arange(20.0); y = np.where(x < 7, 1.0, np.where(x < 14, 5.0, 2.0))
mse = lambda r: ((boost(x, y, r, 0.3) - y) ** 2).mean()
assert mse(0) > mse(5) > mse(50)
assert mse(50) < 0.05` },
  ],
  interview: [{ q: "Bagging against boosting?", weak: "Both are just many trees.",
    strong: "Bagging trains deep trees independently on resamples and averages them to reduce variance. Boosting adds shallow trees in sequence, each fitting the remaining error, mainly reducing bias, so it needs early stopping.",
    points: ["parallel against sequential", "variance against bias", "early stopping"] }],
  apply: [["Banking", "Credit scoring."], ["E-commerce", "Ranking products."], ["Logistics", "Predicting delivery time."]],
  cards: [["What does each new tree fit?", "The current errors (gradients)."], ["What controls overfitting?", "Learning rate with early stopping, tree size, regularisation."]],
  more: "LightGBM documentation: Parameters tuning.",
});
