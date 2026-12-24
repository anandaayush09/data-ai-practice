import { d, r } from '../../schema';
export default d({
  teach: "k-means splits points into k groups, each around its own centre. It is the standard clustering question.\n\n### The loop\n1. Choose k starting centres.\n2. **Assign** each point to the nearest centre.\n3. **Update** each centre to the mean of its points.\n4. Repeat until assignments stop changing or a step limit is reached.\n\nEach step cannot increase the total squared distance, so it converges, but possibly to a poor local solution.\n\n### Starting points\nBad starts give bad clusters. **k-means++** picks centres far apart, with probability proportional to squared distance. Run several starts and keep the lowest inertia, the sum of squared distances to the centres.\n\n### Choosing k\nInertia always falls as k grows. Look for an elbow, use the silhouette score, and above all ask whether the groups can be described and acted on.\n\n### Scaling\nDistance depends on units. Standardise, or income in rupees will swamp age in years.\n\n### Assumptions\nIt favours round groups of similar size and spread. It struggles with long shapes, very unequal sizes and outliers, which drag means. Alternatives are Gaussian mixtures, DBSCAN and hierarchical clustering.\n\n### Vectorising\n`X[:, None, :] - centres[None, :, :]` gives every point minus every centre; sum the squares over the last axis and take `argmin`.\n\n### Empty clusters\nA centre can lose all its points: keep it where it is or re-seed it, and say which.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python", packages: ["numpy"],
      code: r`import numpy as np
X = np.array([1.0, 2.0, 3.0, 10.0, 11.0, 12.0])
c = np.array([1.0, 2.0])
for step in range(1, 6):
    labels = np.abs(X[:, None] - c[None, :]).argmin(axis=1)
    new = np.array([X[labels == k].mean() for k in range(2)])
    inertia = ((X - new[labels]) ** 2).sum()
    print(step, 'labels', labels, 'centres', new.round(2), 'inertia', round(float(inertia), 1))
    if np.allclose(new, c):
        break
    c = new`,
      output: "1 labels [0 1 1 1 1 1] centres [1.  7.6] inertia 89.2\n2 labels [0 0 0 1 1 1] centres [ 2. 11.] inertia 4.0\n3 labels [0 0 0 1 1 1] centres [ 2. 11.] inertia 4.0",
      steps: ["The centres start badly, both in the left group.", "Points are assigned to the nearer centre, then centres move to the means.", "Inertia never rises from step to step.", "It stops when the centres no longer move."] },
  practice: [
    { kind: "python", prompt: "Write `inertia(X, centers, labels)` for 2-D arrays.", packages: ["numpy"],
      starter: r`import numpy as np
def inertia(X, centers, labels):
    return 0.0`,
      solution: r`import numpy as np
def inertia(X, centers, labels):
    return float(((X - centers[labels]) ** 2).sum())`,
      tests: r`import numpy as np
X = np.array([[0.0, 0.0], [2.0, 0.0], [10.0, 1.0]])
assert inertia(X, np.array([[1.0, 0.0], [10.0, 0.0]]), np.array([0, 0, 1])) == 3.0` },
    { kind: "python", prompt: "Write `assign(X, centers)` returning the index of the nearest centre for each row, without a Python loop.", packages: ["numpy"],
      starter: r`import numpy as np
def assign(X, centers):
    return np.zeros(len(X), dtype=int)`,
      solution: r`import numpy as np
def assign(X, centers):
    d = ((X[:, None, :] - centers[None, :, :]) ** 2).sum(axis=2)
    return d.argmin(axis=1)`,
      tests: r`import numpy as np
X = np.array([[0.0, 0.0], [5.0, 5.0], [1.0, 0.0], [4.0, 6.0]])
assert list(assign(X, np.array([[0.0, 0.0], [5.0, 5.0]]))) == [0, 1, 0, 1]` },
    { kind: "python", prompt: "`update(X, labels, centers)` produces `nan` when a cluster has no points. Keep the old centre in that case.", packages: ["numpy"], bug: true,
      starter: r`import numpy as np
def update(X, labels, centers):
    return np.array([X[labels == k].mean(axis=0) for k in range(len(centers))])`,
      solution: r`import numpy as np
def update(X, labels, centers):
    return np.array([X[labels == k].mean(axis=0) if (labels == k).any() else centers[k]
                     for k in range(len(centers))])`,
      tests: r`import numpy as np
X = np.array([[1.0, 1.0], [3.0, 3.0]])
c = np.array([[0.0, 0.0], [9.0, 9.0]])
assert np.allclose(update(X, np.array([0, 0]), c), [[2, 2], [9, 9]])` },
  ],
  held: { kind: "python", prompt: "Write `farthest_start(X, k)`: start with `X[0]`, then repeatedly add the point farthest from its nearest chosen centre.", packages: ["numpy"],
      starter: r`import numpy as np
def farthest_start(X, k):
    return X[:k]`,
      solution: r`import numpy as np
def farthest_start(X, k):
    centers = [X[0]]
    while len(centers) < k:
        d = ((X[:, None, :] - np.array(centers)[None, :, :]) ** 2).sum(axis=2).min(axis=1)
        centers.append(X[d.argmax()])
    return np.array(centers)`,
      tests: r`import numpy as np
X = np.array([[0.0, 0.0], [0.1, 0.0], [10.0, 0.0], [0.0, 8.0]])
assert np.allclose(farthest_start(X, 3), [[0, 0], [10, 0], [0, 8]])` },
  interview: [
    { q: "What are the weaknesses of k-means?",
      weak: "It is slow.",
      strong: "You must choose k, results depend on the start, it assumes round similar-sized groups, outliers pull the means, and it needs scaled numeric features. I run several starts and check the clusters mean something.",
      points: ["k and initialisation", "shape assumptions", "scaling and outliers"],
      followups: [["How do you choose k?", "Elbow and silhouette as guides, then usefulness and stability."], ["Categorical data?", "Plain means do not apply; use k-modes or another distance and method."], ["Does it always converge?", "Yes, to a local minimum, since inertia cannot increase and there are finitely many assignments."]] },
    { q: "What does k-means++ do?",
      weak: "It picks random points.",
      strong: "It chooses starting centres spread apart, with probability related to squared distance from those already chosen, giving better and more consistent results.",
      points: ["spread starts", "better local minimum"] },
  ],
  checked: {"source": "Hands-On Machine Learning with Scikit-Learn and PyTorch, chapter 8, Unsupervised Learning Techniques", "date": "24 December 2026"},
});
