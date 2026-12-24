import { d, r } from '../../schema';
export default d({
  teach: "A decision tree asks one yes or no question after another. Each split is chosen to make the groups below it as pure as possible.\n\n### How a split is chosen\nFor classification, the usual measure is **Gini** impurity or entropy; for regression, the fall in variance. The tree tries every feature and threshold, takes the best, and repeats. It is greedy and does not look ahead.\n\n### Why trees are useful\nNo scaling needed, they handle mixed types, capture interactions and give rules people can read.\n\n### Why one tree is not enough\nGrown fully, it memorises the training data. Small changes in the data give a very different tree: high variance. Limit depth and leaf size, or prune.\n\n### Random forest\nGrow many trees, each on a **bootstrap sample** of rows and with a random subset of features at each split, then average. The randomness makes the trees differ, so their errors partly cancel. More trees do not cause overfitting; they just stop helping.\n\n### Out-of-bag score\nEach tree leaves out about a third of the rows. Scoring each row with the trees that did not see it gives a free validation estimate.\n\n### Importance\nImpurity-based importance favours features with many distinct values. **Permutation importance**, on held-out data, is more trustworthy.\n\n### Limits\nTrees cannot extrapolate: beyond the training range they predict a constant, which matters for trends.\n\nIn practice, start with a few hundred trees and a modest minimum leaf size, then look at the gap between the training score and the out-of-bag score. A large gap suggests the leaves are too small.\n\n### Common mistakes\n- Reading importance as causation.\n- Using a forest to forecast a rising series.",
  example: { kind: "python",
      code: r`def gini(y):
    if not y:
        return 0.0
    p = sum(y) / len(y)
    return 2 * p * (1 - p)
x = [1, 2, 3, 4, 5, 6]
y = [0, 0, 0, 1, 0, 1]
print('parent', round(gini(y), 3))
for t in (2.5, 3.5, 4.5):
    left = [b for a, b in zip(x, y) if a <= t]
    right = [b for a, b in zip(x, y) if a > t]
    after = (len(left) * gini(left) + len(right) * gini(right)) / len(y)
    print('split at', t, 'impurity', round(after, 3), 'gain', round(gini(y) - after, 3))`,
      output: "parent 0.444\nsplit at 2.5 impurity 0.333 gain 0.111\nsplit at 3.5 impurity 0.222 gain 0.222\nsplit at 4.5 impurity 0.417 gain 0.028",
      steps: ["The parent node mixes the two classes.", "Each candidate threshold makes two groups.", "Impurity of the groups is weighted by their size.", "The threshold with the largest gain becomes the split."] },
  practice: [
    { kind: "choice", prompt: "Why does a random forest use a random subset of features at each split?",
      options: ["So the trees differ more and their errors cancel on averaging", "So each tree can be trained on data with fewer missing values", "So no feature is ever used twice anywhere in one tree", "So the forest can extrapolate beyond the training range"],
      answer: [0], why: "Averaging helps most when the trees are not alike." },
    { kind: "python", prompt: "Write `best_split(x, y)`: the threshold (midpoint between sorted distinct x) with the lowest weighted Gini.",
      starter: r`def best_split(x, y):
    return 0`,
      solution: r`def best_split(x, y):
    def gini(v):
        if not v:
            return 0
        p = sum(v) / len(v)
        return 2 * p * (1 - p)
    values = sorted(set(x))
    def score(t):
        l = [b for a, b in zip(x, y) if a <= t]
        r = [b for a, b in zip(x, y) if a > t]
        return len(l) * gini(l) + len(r) * gini(r)
    return min(((a + b) / 2 for a, b in zip(values, values[1:])), key=score)`,
      tests: r`assert best_split([1, 2, 8, 9], [0, 0, 1, 1]) == 5
assert best_split([5, 1, 3], [1, 0, 0]) == 4` },
    { kind: "python", prompt: "A forest predicts by majority vote. This takes the first tree’s answer. Return the most common label per row, choosing the smaller label on a tie.", bug: true,
      starter: r`def vote(predictions):
    return predictions[0]`,
      solution: r`def vote(predictions):
    out = []
    for row in zip(*predictions):
        out.append(max(sorted(set(row)), key=row.count))
    return out`,
      tests: r`assert vote([[1, 0, 1], [0, 0, 1], [0, 1, 1]]) == [0, 0, 1]
assert vote([[1], [0]]) == [0]` },
  ],
  held: { kind: "python", prompt: "Write `oob_rows(n, samples)`: for each bootstrap sample (a list of row numbers) return the sorted rows it did not include.",
      starter: r`def oob_rows(n, samples):
    return []`,
      solution: r`def oob_rows(n, samples):
    return [sorted(set(range(n)) - set(s)) for s in samples]`,
      tests: r`assert oob_rows(4, [[0, 0, 2, 2], [1, 3, 3, 0]]) == [[1, 3], [2]]` },
  interview: [
    { q: "How does a random forest differ from a single tree?",
      weak: "It is just bigger.",
      strong: "It averages many trees grown on bootstrap samples with random feature subsets, trading a little bias for much lower variance. It loses the single readable set of rules.",
      points: ["bootstrap and feature sampling", "variance reduction", "interpretability cost"],
      followups: [["Can adding trees overfit?", "No: the average converges; depth of the trees can."], ["Which importance do you report?", "Permutation importance on held-out data, with a caution about correlated features."], ["Forecasting a growing metric?", "A forest cannot go beyond seen values; model the change or use another method."]] },
    { q: "How do you stop a single tree overfitting?",
      weak: "Grow it deeper.",
      strong: "Limit depth, require a minimum number of rows per leaf, or prune by cross-validated complexity.",
      points: ["depth and leaf size", "pruning"] },
  ],
  checked: {"source": "Hands-On Machine Learning with Scikit-Learn and PyTorch, chapter 5 and 6, Decision Trees; Random Forests", "date": "24 December 2026"},
});
