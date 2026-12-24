import { c, r } from '../schema';
export default c({
  title: "Linear and logistic regression",
  depth: "working",
  understand: {
    what: "Linear regression predicts a number as a weighted sum; logistic regression passes that sum through a sigmoid to give a probability.",
    why: "Fast, stable and explainable: the baseline to beat and often good enough.",
    how: "Scale features, regularise (L2 shrinks, L1 can zero weights), and read a logistic coefficient as a change in log-odds per unit.",
    when: "First model, small data, or when decisions must be explained.",
    alternatives: "Trees and boosting for interactions and non-linearity.",
    misleads: "Coefficients of correlated features swing and can flip sign. A coefficient is not a causal effect.",
    code: r`p = 1 / (1 + exp(-(b0 + b1*x1 + b2*x2)))
odds ratio for x1 = exp(b1)`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `predict_proba(X, w, b)` for logistic regression, and `log_loss(y, p)` clipped to avoid infinity.",
      starter: r`import numpy as np
def predict_proba(X, w, b):
    return X @ w + b
def log_loss(y, p):
    return 0.0`,
      solution: r`import numpy as np
def predict_proba(X, w, b):
    return 1 / (1 + np.exp(-(X @ w + b)))
def log_loss(y, p):
    p = np.clip(p, 1e-15, 1 - 1e-15)
    return float(-np.mean(y * np.log(p) + (1 - y) * np.log(1 - p)))`,
      tests: r`import numpy as np
p = predict_proba(np.array([[0.0], [100.0]]), np.array([1.0]), 0.0)
assert p[0] == 0.5 and p[1] > 0.99
assert abs(log_loss(np.array([1, 0]), np.array([0.5, 0.5])) - np.log(2)) < 1e-9
assert np.isfinite(log_loss(np.array([1]), np.array([0.0])))` },
  ],
  interview: [{ q: "L1 or L2 regularisation?", weak: "L2 is always better.",
    strong: "L2 shrinks all weights and handles correlated features smoothly; L1 drives some to exactly zero, giving a sparser model. I choose by validation, and scale features first either way.",
    points: ["shrink against select", "scaling", "validate"] }],
  apply: [["Banking", "Probability of default."], ["Healthcare", "Risk of readmission."], ["E-commerce", "Price effect on demand."]],
  cards: [["What does exp(coefficient) give in logistic regression?", "The odds ratio per unit."], ["Which penalty zeroes weights?", "L1."]],
  more: "Hands-On Machine Learning: training models.",
});
