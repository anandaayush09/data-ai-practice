import { c, r } from '../schema';
export default c({
  title: "k-means",
  depth: "working",
  level: { da: 0 },
  understand: { what: "Alternate between assigning points to the nearest centre and moving each centre to its points' mean.", why: "A favourite from-scratch exercise.", how: "Initialise, assign, update, stop when assignments settle.", when: "Learning and interviews.", misleads: "The result depends on the starting centres." },
  practice: [{ kind: "python", prompt: "Write `kmeans(X, centers, steps)` returning `(labels, centers)`. Keep a centre where it is if it gets no points.", packages: ["numpy"], 
    starter: r`import numpy as np
def kmeans(X, centers, steps=20):
    return np.zeros(len(X), int), centers`,
    solution: r`import numpy as np
def kmeans(X, centers, steps=20):
    centers = centers.astype(float).copy()
    for _ in range(steps):
        labels = ((X[:, None] - centers[None]) ** 2).sum(2).argmin(1)
        for k in range(len(centers)):
            if (labels == k).any():
                centers[k] = X[labels == k].mean(0)
    return labels, centers`,
    tests: r`import numpy as np
X = np.array([[0, 0], [0, 1], [10, 10], [10, 11]])
labels, c = kmeans(X, np.array([[0, 0], [10, 10]]))
assert labels.tolist() == [0, 0, 1, 1]
assert np.allclose(c, [[0, 0.5], [10, 10.5]])
_, c2 = kmeans(X, np.array([[0, 0], [99, 99], [10, 10]]))
assert np.allclose(c2[1], [99, 99])` }],
  interview: [{ q: "What are the weaknesses of k-means?", weak: "None.", strong: "You choose k, it assumes round similar-sized clusters, is sensitive to scale, outliers and initial centres. k-means++ and several restarts help.", points: ["choose k", "shape and scale", "initialisation"] }],
  apply: [["E-commerce", "Customer groups."], ["Voice agents", "Grouping call embeddings."], ["Manufacturing", "Operating modes."]],
  cards: [["Two repeating steps?", "Assign and update."], ["A better initialisation?", "k-means++."]],
  more: "Hands-On Machine Learning: unsupervised learning.",
});
