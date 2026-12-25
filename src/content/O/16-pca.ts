import { c, r } from '../schema';
export default c({
  title: "PCA",
  depth: "conceptual",
  understand: {
    what: "Rotating features into new, uncorrelated directions ordered by how much variance they hold.",
    why: "Compresses many correlated columns and helps visualise.",
    when: "Correlated numeric features, plotting high-dimensional data, removing noise.",
    how: "Scale, fit on training data, keep enough components for the variance you want.",
    misleads: "High variance is not the same as useful for prediction, and components are hard to explain.",
    code: r`PCA(n_components=0.95).fit(StandardScaler().fit_transform(X_train))`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `explained_ratio(X)`: the share of variance held by each principal component, largest first.",
      starter: r`import numpy as np
def explained_ratio(X):
    return X.var(axis=0)`,
      solution: r`import numpy as np
def explained_ratio(X):
    s = np.linalg.svd(X - X.mean(axis=0), compute_uv=False) ** 2
    return s / s.sum()`,
      tests: r`import numpy as np
a = np.arange(10.0)
r = explained_ratio(np.column_stack([a, 2 * a]))
assert np.isclose(r[0], 1) and np.isclose(r.sum(), 1)` },
  ],
  interview: [{ q: "What does PCA do and when would you avoid it?", weak: "It selects the best features.",
    strong: "It builds new orthogonal directions of maximum variance, not a selection of original features. I avoid it when features must be explained or when the signal is in low-variance directions.",
    points: ["new directions", "variance not target", "interpretability"] }],
  cards: [["Does PCA use the labels?", "No."], ["Why scale first?", "Otherwise large units dominate the variance."]],
  more: "scikit-learn: PCA.",
});
