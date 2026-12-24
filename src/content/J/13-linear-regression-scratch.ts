import { c, r } from '../schema';
export default c({
  title: "Linear regression from scratch",
  depth: "working",
  level: { da: 0 },
  understand: { what: "Fitting weights by gradient descent on mean squared error.", why: "Shows you understand what the library does.", how: "Predict, compute error, step against the gradient; scale features.", when: "Interviews and learning.", misleads: "Too large a learning rate diverges; unscaled features converge slowly." },
  practice: [{ kind: "python", prompt: "Write `fit(X, y, lr, steps)` returning weights `w` and bias `b`.", packages: ["numpy"], 
    starter: r`import numpy as np
def fit(X, y, lr=0.1, steps=500):
    return np.zeros(X.shape[1]), 0.0`,
    solution: r`import numpy as np
def fit(X, y, lr=0.1, steps=500):
    w, b = np.zeros(X.shape[1]), 0.0
    for _ in range(steps):
        err = X @ w + b - y
        w -= lr * 2 * X.T @ err / len(y)
        b -= lr * 2 * err.mean()
    return w, b`,
    tests: r`import numpy as np
g = np.random.default_rng(0)
X = g.standard_normal((200, 2))
y = X @ [3.0, -2.0] + 5
w, b = fit(X, y)
assert np.allclose(w, [3, -2], atol=1e-3) and abs(b - 5) < 1e-3` }],
  interview: [{ q: "Derive the gradient for linear regression.", weak: "The library does that.", strong: "Loss is the mean of squared errors; the derivative for weights is 2/n times X transpose times the error, and for the bias twice the mean error.", points: ["loss", "gradient", "update"] }],
  apply: [["E-commerce", "Demand against price."], ["Manufacturing", "Energy use against output."], ["Education", "Score against study hours."]],
  cards: [["Gradient for w?", "(2/n) X^T (Xw + b - y)."], ["Symptom of a too-large step?", "Loss grows."]],
  more: "Hands-On Machine Learning: training models.",
});
