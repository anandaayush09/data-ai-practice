import { d, r } from '../../schema';
export default d({
  teach: "Writing linear regression by hand shows that you understand what a library's `fit` does.\n\n### The model\nA prediction is `y_hat = X @ w + b`. Training chooses `w` and `b` to make the mean squared error small.\n\n### Gradient\nWith `error = y_hat - y`, the gradient of the mean squared error is `(2/n) * X.T @ error` for the weights and `2 * error.mean()` for the intercept. Move against it: `w -= lr * grad_w`.\n\n### Learning rate\nToo small and training crawls; too large and the loss grows without limit. **Scale the features**, or one with large values forces a tiny step for all. Standardise using the training mean and standard deviation, and apply the same to new data.\n\n### Closed form\nLeast squares has an exact solution. `np.linalg.lstsq` solves it stably; inverting `X.T @ X` directly is fragile when columns are nearly copies of each other. Gradient descent matters when the data is large or the model has no closed form.\n\n### Regularisation\nRidge adds `lambda` times the sum of squared weights to the loss, adding `2 * lambda * w` to the gradient. It shrinks weights and steadies correlated features. The intercept is normally not penalised.\n\n### Checking\nLoss should fall every step. Compare with a library result, and with predicting the mean.\n\n### Shapes\nPrint them. A column of shape `(n, 1)` minus a vector of shape `(n,)` broadcasts into an `n` by `n` matrix without an error.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python", packages: ["numpy"],
      code: r`import numpy as np
X = np.array([[1.0], [2.0], [3.0], [4.0]])
y = np.array([5.0, 7.0, 9.0, 11.0])
w, b = np.zeros(1), 0.0
for step in range(1, 2001):
    error = X @ w + b - y
    w -= 0.05 * (2 / len(y)) * (X.T @ error)
    b -= 0.05 * 2 * error.mean()
    if step in (1, 10, 100, 2000):
        print(step, 'loss', round(float((error ** 2).mean()), 4), 'w', w.round(3), 'b', round(float(b), 3))
print('wrong shape:', (y.reshape(-1, 1) - y).shape)`,
      output: "1 loss 69.0 w [2.25] b 0.8\n10 loss 0.5504 w [2.608] b 1.212\n100 loss 0.0364 w [2.156] b 2.54\n2000 loss 0.0 w [2.] b 3.0\nwrong shape: (4, 4)",
      steps: ["The data follows y = 2x + 3.", "Each step moves the weight and intercept against the gradient.", "The loss falls quickly and the values approach 2 and 3.", "The last line shows the broadcasting trap: a 4 by 4 result, not 4 numbers."] },
  practice: [
    { kind: "python", prompt: "Write `predict(X, w, b)` and `mse(y, y_hat)` with NumPy.", packages: ["numpy"],
      starter: r`import numpy as np
def predict(X, w, b):
    return w
def mse(y, y_hat):
    return 0.0`,
      solution: r`import numpy as np
def predict(X, w, b):
    return X @ w + b
def mse(y, y_hat):
    return float(((y - y_hat) ** 2).mean())`,
      tests: r`import numpy as np
X = np.array([[1.0, 2.0], [3.0, 4.0]])
p = predict(X, np.array([1.0, 0.5]), 1.0)
assert np.allclose(p, [3.0, 6.0])
assert mse(np.array([3.0, 8.0]), p) == 2.0` },
    { kind: "python", prompt: "Write `standardise(train, test)`: scale both using the mean and standard deviation of `train` only; a column with no spread becomes 0.", packages: ["numpy"],
      starter: r`import numpy as np
def standardise(train, test):
    return train, test`,
      solution: r`import numpy as np
def standardise(train, test):
    mean, sd = train.mean(axis=0), train.std(axis=0)
    sd = np.where(sd == 0, 1, sd)
    return (train - mean) / sd, (test - mean) / sd`,
      tests: r`import numpy as np
tr = np.array([[1.0, 7.0], [3.0, 7.0]])
a, b = standardise(tr, np.array([[5.0, 7.0]]))
assert np.allclose(a, [[-1, 0], [1, 0]])
assert np.allclose(b, [[3, 0]])` },
    { kind: "python", prompt: "This ridge gradient also penalises the intercept and misses the factor 2 on the penalty. Fix `ridge_grad` for loss `mean(error**2) + lam * sum(w**2)`; return `(grad_w, grad_b)`.", packages: ["numpy"], bug: true,
      starter: r`import numpy as np
def ridge_grad(X, y, w, b, lam):
    error = X @ w + b - y
    grad_w = (2 / len(y)) * (X.T @ error) + lam * w
    grad_b = 2 * error.mean() + lam * b
    return grad_w, grad_b`,
      solution: r`import numpy as np
def ridge_grad(X, y, w, b, lam):
    error = X @ w + b - y
    grad_w = (2 / len(y)) * (X.T @ error) + 2 * lam * w
    grad_b = 2 * error.mean()
    return grad_w, grad_b`,
      tests: r`import numpy as np
X = np.array([[1.0], [2.0]])
y = np.array([1.0, 2.0])
w, b, lam = np.array([1.0]), 1.0, 0.5
gw, gb = ridge_grad(X, y, w, b, lam)
def loss(w_, b_):
    return ((X @ w_ + b_ - y) ** 2).mean() + lam * (w_ ** 2).sum()
h = 1e-6
assert abs(gw[0] - (loss(w + h, b) - loss(w - h, b)) / (2 * h)) < 1e-4
assert abs(gb - (loss(w, b + h) - loss(w, b - h)) / (2 * h)) < 1e-4` },
  ],
  held: { kind: "python", prompt: "Write `fit_exact(X, y)` returning `(w, b)` with `np.linalg.lstsq` after adding a column of ones.", packages: ["numpy"],
      starter: r`import numpy as np
def fit_exact(X, y):
    return np.zeros(X.shape[1]), 0.0`,
      solution: r`import numpy as np
def fit_exact(X, y):
    A = np.column_stack([X, np.ones(len(X))])
    coef = np.linalg.lstsq(A, y, rcond=None)[0]
    return coef[:-1], float(coef[-1])`,
      tests: r`import numpy as np
X = np.array([[1.0, 0.0], [0.0, 1.0], [2.0, 1.0], [3.0, 5.0]])
y = X @ np.array([2.0, -1.0]) + 4
w, b = fit_exact(X, y)
assert np.allclose(w, [2, -1]) and abs(b - 4) < 1e-9` },
  interview: [
    { q: "Derive the gradient for linear regression.",
      weak: "I call fit.",
      strong: "Loss is the mean of squared errors, error = Xw + b - y. Differentiating gives 2/n times X transpose times error for w, and twice the mean error for b. I update against it with a learning rate, or solve least squares directly.",
      points: ["loss", "gradient for w and b", "update or closed form"],
      followups: [["Why scale features?", "So one step size suits every direction and convergence is faster."], ["When does the closed form struggle?", "With many features or strongly collinear ones; use a stable solver or regularise."], ["What are the assumptions?", "A linear relation and, for standard errors, independent errors with similar spread."]] },
    { q: "What does ridge change?",
      weak: "It removes features.",
      strong: "It adds a squared penalty that shrinks weights towards zero, reducing variance. Lasso, with absolute values, can set weights to exactly zero.",
      points: ["shrinks", "lasso contrast"] },
  ],
  checked: {"source": "Hands-On Machine Learning with Scikit-Learn and PyTorch, chapter 4, Training Models", "date": "24 December 2026"},
});
