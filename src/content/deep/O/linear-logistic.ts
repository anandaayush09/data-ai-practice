import { d, r } from '../../schema';
export default d({
  teach: "Linear and logistic regression are the first models to try on tabular data: fast, stable and explainable.\n\n### Linear regression\nThe prediction is an intercept plus a weight for each feature. It assumes effects add up and are roughly straight. Check the residuals: a pattern means something is missed, such as a curve or an interaction.\n\n### Logistic regression\nThe same weighted sum, passed through a sigmoid to give a probability. A weight is the change in **log odds** per unit, holding other features fixed.\n\n### Regularisation\n- **L2 (ridge)** shrinks all weights and keeps correlated features stable.\n- **L1 (lasso)** can set weights to exactly zero, selecting features.\nThe strength is chosen by cross-validation. Scale features first, or the penalty falls unevenly.\n\n### Correlated features\nWhen two columns carry the same information, individual weights can swing and even change sign, while predictions stay fine. Do not read such a weight as a cause.\n\n### Making them stronger\nAdd interactions, log or bin skewed values, and encode categories. A well-prepared linear model often comes close to boosted trees and is easier to defend.\n\n### When they fall short\nStrong non-linear effects and many interactions favour trees. Very different groups may need separate terms.\n\nRead the intercept as the prediction when every feature is zero, which only makes sense if zero is meaningful. Centring features, by subtracting their average, makes the intercept the prediction for a typical case and often makes the weights easier to discuss.\n\n### Common mistakes\n- Treating a coefficient as a causal effect.\n- Comparing weight sizes across unscaled features.\n- Using linear regression for a yes or no outcome.\n- Ignoring outliers that drag the line.",
  example: { kind: "python", packages: ["numpy"],
      code: r`import numpy as np
x1 = np.array([1.0, 2, 3, 4, 5, 6])
x2 = x1 + np.array([0.01, -0.01, 0.02, -0.02, 0.01, 0.0])
y = 3 * x1 + np.array([0.5, -0.4, 0.3, -0.2, 0.4, -0.5])
X = np.column_stack([x1, x2])
for lam in (0.0, 1.0):
    w = np.linalg.solve(X.T @ X + lam * np.eye(2), X.T @ y)
    print('lambda', lam, 'weights', w.round(2), 'sum', round(float(w.sum()), 2))`,
      output: "lambda 0.0 weights [-18.25  21.23] sum 2.98\nlambda 1.0 weights [1.47 1.5 ] sum 2.97",
      steps: ["The two columns are almost copies of each other.", "Without a penalty the weights are large and opposite, although only their sum matters.", "With L2 the weight is shared between them.", "The sum, and so the predictions, barely change."] },
  practice: [
    { kind: "choice", prompt: "Which penalty can remove features entirely?",
      options: ["L1, the sum of absolute values of the weights", "L2, the sum of the squared values of the weights", "Early stopping of the gradient descent steps", "Standardising every feature before fitting it"],
      answer: [0], why: "The corners of the L1 penalty put weights at exactly zero." },
    { kind: "python", prompt: "Write `odds_ratio(weight, units)`: how the odds are multiplied when a feature rises by `units` in a logistic model.",
      starter: r`import math

def odds_ratio(weight, units):
    return weight * units`,
      solution: r`import math

def odds_ratio(weight, units):
    return math.exp(weight * units)`,
      tests: r`import math
assert odds_ratio(0, 5) == 1
assert abs(odds_ratio(math.log(2), 1) - 2) < 1e-9
assert abs(odds_ratio(math.log(2), 3) - 8) < 1e-9` },
    { kind: "python", prompt: "`fit_line(x, y)` returns slope and intercept but forgets to centre `x` and `y`, so the slope is wrong whenever the line has an intercept. Fix it.", bug: true,
      starter: r`def fit_line(x, y):
    slope = sum(a * b for a, b in zip(x, y)) / sum(a * a for a in x)
    return slope, sum(y) / len(y) - slope * sum(x) / len(x)`,
      solution: r`def fit_line(x, y):
    mx, my = sum(x) / len(x), sum(y) / len(y)
    slope = sum((a - mx) * (b - my) for a, b in zip(x, y)) / sum((a - mx) ** 2 for a in x)
    return slope, my - slope * mx`,
      tests: r`s, i = fit_line([1, 2, 3, 4], [13, 15, 17, 19])
assert abs(s - 2) < 1e-9 and abs(i - 11) < 1e-9` },
  ],
  held: { kind: "python", prompt: "Write `soft_threshold(w, t)`: shrink `w` towards zero by `t`, returning 0 if it is within `t` of zero. This is what L1 does to a weight.",
      starter: r`def soft_threshold(w, t):
    return w - t`,
      solution: r`def soft_threshold(w, t):
    if w > t:
        return w - t
    if w < -t:
        return w + t
    return 0`,
      tests: r`assert soft_threshold(5, 2) == 3
assert soft_threshold(-5, 2) == -3
assert soft_threshold(1, 2) == 0
assert soft_threshold(-2, 2) == 0` },
  interview: [
    { q: "A coefficient has the opposite sign to what the business expects. What do you check?",
      weak: "The model is wrong.",
      strong: "Correlated features, a confounder such as segment, the reference category, outliers and units. Then whether the single-feature relationship agrees, and whether the sign is stable across folds.",
      points: ["collinearity", "confounding", "stability"],
      followups: [["How do you detect collinearity?", "A correlation matrix or variance inflation factors."], ["Does it matter for prediction?", "Little, if the same relationships hold in new data; it matters for explanation."], ["What would you do?", "Combine or drop one, use ridge, and report them together."]] },
    { q: "Why start with logistic regression?",
      weak: "It is old.",
      strong: "It is quick, gives calibrated-ish probabilities and readable weights, and sets a baseline that a complex model must clearly beat.",
      points: ["baseline", "interpretability"] },
  ],
  checked: {"source": "Hands-On Machine Learning with Scikit-Learn and PyTorch, chapter 4, Training Models", "date": "24 December 2026"},
});
