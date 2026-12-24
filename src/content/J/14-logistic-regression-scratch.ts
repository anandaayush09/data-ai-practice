import { c, r } from '../schema';
export default c({
  title: "Logistic regression from scratch",
  depth: "working",
  level: { da: 0 },
  understand: { what: "Gradient descent on log loss with a sigmoid output.", why: "The usual from-scratch interview question for classification.", how: "p = sigmoid(Xw + b); the gradient is X^T(p - y)/n.", when: "Interviews and learning.", misleads: "Separable data drives weights ever larger without regularisation." },
  practice: [{ kind: "python", prompt: "Write `fit(X, y, lr, steps)` returning `(w, b)`.", packages: ["numpy"], 
    starter: r`import numpy as np
def fit(X, y, lr=0.5, steps=300):
    return np.zeros(X.shape[1]), 0.0`,
    solution: r`import numpy as np
def fit(X, y, lr=0.5, steps=300):
    w, b = np.zeros(X.shape[1]), 0.0
    for _ in range(steps):
        p = 1 / (1 + np.exp(-(X @ w + b)))
        w -= lr * X.T @ (p - y) / len(y)
        b -= lr * (p - y).mean()
    return w, b`,
    tests: r`import numpy as np
g = np.random.default_rng(1)
X = g.standard_normal((300, 2))
y = (X[:, 0] - X[:, 1] > 0).astype(float)
w, b = fit(X, y)
assert ((X @ w + b > 0) == y).mean() > 0.97` }],
  interview: [{ q: "Why log loss rather than squared error?", weak: "No reason.", strong: "Log loss is the likelihood of the labels, is convex for this model and penalises confident mistakes strongly; squared error with a sigmoid flattens gradients.", points: ["likelihood", "convex", "strong penalty"] }],
  apply: [["Banking", "Default yes or no."], ["Healthcare", "Readmission risk."], ["Cybersecurity", "Phishing or not."]],
  cards: [["Sigmoid formula?", "1 / (1 + e^-z)."], ["Gradient for w?", "X^T (p - y) / n."]],
  more: "Hands-On Machine Learning: logistic regression.",
});
