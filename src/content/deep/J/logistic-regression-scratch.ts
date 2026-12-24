import { d, r } from '../../schema';
export default d({
  teach: "Logistic regression is a linear score passed through a sigmoid to give a probability. It is the usual baseline for classification and a favourite whiteboard question.\n\n### The model\n`z = X @ w + b`, then `p = 1 / (1 + exp(-z))`. The score `z` is the **log odds**: a unit increase in a feature adds its weight to the log odds, multiplying the odds by `exp(w)`.\n\n### Loss\nLog loss, or cross-entropy: `-mean(y*log(p) + (1-y)*log(1-p))`. It punishes confident mistakes heavily and, unlike squared error on a sigmoid, is convex, so there is one minimum.\n\n### Gradient\nIt simplifies to `X.T @ (p - y) / n` for the weights and `mean(p - y)` for the intercept, the same shape as linear regression.\n\n### Numerical care\nClip probabilities away from 0 and 1 before taking logs, and clip `z` to avoid overflow in `exp`.\n\n### Threshold\n0.5 is only a default. Choose it from the cost of false positives and false negatives, on validation data, not on the test set.\n\n### Imbalance\nWith rare positives, weight the classes or move the threshold, and judge with precision and recall.\n\n### Separable data\nIf a feature splits the classes perfectly, the weights grow without limit; regularisation stops that. Library versions usually regularise by default, which is why your result may differ.\n\n### More classes\nUse softmax, one score per class.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python", packages: ["numpy"],
      code: r`import numpy as np
x = np.array([1.0, 2.0, 3.0, 4.0, 5.0, 6.0])
y = np.array([0, 0, 1, 0, 1, 1])
w, b = 0.0, 0.0
for step in range(20000):
    p = 1 / (1 + np.exp(-(w * x + b)))
    w -= 0.1 * ((p - y) * x).mean()
    b -= 0.1 * (p - y).mean()
p = 1 / (1 + np.exp(-(w * x + b)))
print('w', round(float(w), 2), 'b', round(float(b), 2))
print('p', p.round(2))
print('log loss', round(float(-(y * np.log(p) + (1 - y) * np.log(1 - p)).mean()), 3))
print('boundary at x =', round(float(-b / w), 2), 'odds multiply by', round(float(np.exp(w)), 2))`,
      output: "w 1.21 b -4.25\np [0.05 0.14 0.35 0.65 0.86 0.95]\nlog loss 0.413\nboundary at x = 3.5 odds multiply by 3.37",
      steps: ["The classes overlap at 3 and 4, so no line separates them.", "Gradient descent finds the weight and intercept.", "Probabilities rise smoothly with x.", "The boundary is where the probability is one half, and `exp(w)` is the change in odds per unit."] },
  practice: [
    { kind: "python", prompt: "Write `log_loss(y, p)` with probabilities clipped to `[1e-15, 1 - 1e-15]`.", packages: ["numpy"],
      starter: r`import numpy as np
def log_loss(y, p):
    return float(-(y * np.log(p)).mean())`,
      solution: r`import numpy as np
def log_loss(y, p):
    p = np.clip(p, 1e-15, 1 - 1e-15)
    return float(-(y * np.log(p) + (1 - y) * np.log(1 - p)).mean())`,
      tests: r`import numpy as np
assert abs(log_loss(np.array([1, 0]), np.array([0.5, 0.5])) - np.log(2)) < 1e-12
assert np.isfinite(log_loss(np.array([1, 0]), np.array([0.0, 1.0])))
assert log_loss(np.array([0]), np.array([0.01])) < 0.02` },
    { kind: "python", prompt: "Write `best_threshold(y, p, fp_cost, fn_cost)`: among the values in `p`, plus 1.1 for \"predict none\", return the lowest threshold with the smallest total cost, predicting positive when `p >= t`.",
      starter: r`def best_threshold(y, p, fp_cost, fn_cost):
    return 0.5`,
      solution: r`def best_threshold(y, p, fp_cost, fn_cost):
    def cost(t):
        return sum(fp_cost if pi >= t and not yi else fn_cost if pi < t and yi else 0 for yi, pi in zip(y, p))
    return min(sorted(set(p)) + [1.1], key=cost)`,
      tests: r`y, p = [0, 0, 1, 1], [0.1, 0.6, 0.4, 0.9]
assert best_threshold(y, p, 1, 10) == 0.4
assert best_threshold(y, p, 10, 1) == 0.9
assert best_threshold([0, 0], [0.2, 0.3], 1, 1) == 1.1` },
    { kind: "python", prompt: "This sigmoid overflows for large negative scores. Rewrite it to stay finite and correct for any input.", bug: true,
      starter: r`import math
def sigmoid(z):
    return 1 / (1 + math.exp(-z))`,
      solution: r`import math
def sigmoid(z):
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    e = math.exp(z)
    return e / (1 + e)`,
      tests: r`assert sigmoid(0) == 0.5
assert sigmoid(-1000) == 0.0
assert sigmoid(1000) == 1.0
assert abs(sigmoid(2) + sigmoid(-2) - 1) < 1e-12` },
  ],
  held: { kind: "python", prompt: "Write `softmax(z)` for a 1-D NumPy array, stable for large values.", packages: ["numpy"],
      starter: r`import numpy as np
def softmax(z):
    return z / z.sum()`,
      solution: r`import numpy as np
def softmax(z):
    e = np.exp(z - z.max())
    return e / e.sum()`,
      tests: r`import numpy as np
p = softmax(np.array([1000.0, 1000.0, 1000.0]))
assert np.allclose(p, 1 / 3)
q = softmax(np.array([1.0, 2.0, 3.0]))
assert abs(q.sum() - 1) < 1e-12 and q.argmax() == 2
assert abs(q[2] - 0.66524) < 1e-4` },
  interview: [
    { q: "Why log loss rather than squared error?",
      weak: "It is the default.",
      strong: "It is the negative log likelihood of a binary outcome, it is convex with the sigmoid, and its gradient stays large when a prediction is confidently wrong, whereas squared error flattens there.",
      points: ["likelihood", "convex", "strong gradient"],
      followups: [["How do you read a weight?", "It is the change in log odds per unit of the feature; exp(w) is the odds ratio, holding others fixed."], ["Is it a linear model?", "Yes in the log odds: the decision boundary is a straight line or plane."], ["Perfectly separable data?", "Weights diverge without regularisation."]] },
    { q: "How do you choose the threshold?",
      weak: "Always 0.5.",
      strong: "From the costs of the two errors or the number of cases the team can act on, measured on validation data.",
      points: ["costs or capacity", "validation set"] },
  ],
  checked: {"source": "Hands-On Machine Learning with Scikit-Learn and PyTorch, chapter 4, Training Models, logistic regression", "date": "24 December 2026"},
});
