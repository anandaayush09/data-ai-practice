import { d, r } from '../../schema';
export default d({
  teach: "AUC is one number for how well a score ranks positives above negatives, independent of any threshold.\n\n### What it means\nPick a random positive and a random negative. AUC is the probability that the positive has the higher score, counting a tie as half. 0.5 is random ranking, 1 is perfect, and below 0.5 means the ranking is backwards.\n\n### The curve\nThe ROC curve plots the true positive rate against the false positive rate as the threshold moves from high to low. AUC is the area under it, and it equals the pairwise probability above.\n\n### Computing it\nThe direct method compares every pair, which is quadratic. Faster: sort by score and use ranks. With average ranks for ties, `AUC = (sum of positive ranks - p*(p+1)/2) / (p*n)`, where p and n count positives and negatives.\n\n### What it does not tell you\nIt ignores the actual probability values: doubling every score changes nothing, so it says nothing about **calibration**. It also does not tell you about the threshold you will use.\n\n### Rare positives\nThe false positive rate has many negatives in its denominator, so a model can have a high AUC and still produce mostly false alarms. Look at the precision-recall curve and precision at the number you can act on.\n\n### Uncertainty\nWith few positives the estimate is noisy. A bootstrap gives an interval.\n\n### Edge cases\nWith only one class it is undefined: raise or return nothing, not 0.5.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python",
      code: r`y      = [0,   0,   1,   0,   1,   1]
scores = [0.1, 0.3, 0.35, 0.6, 0.7, 0.9]
pairs = [(p, n) for p, a in zip(scores, y) if a for n, b in zip(scores, y) if not b]
print('pairwise', round(sum((p > n) + 0.5 * (p == n) for p, n in pairs) / len(pairs), 4), len(pairs), 'pairs')
ranked = sorted(zip(scores, y))
rank_sum = sum(i for i, (_, a) in enumerate(ranked, 1) if a)
p, n = sum(y), len(y) - sum(y)
print('ranks   ', round((rank_sum - p * (p + 1) / 2) / (p * n), 4))
for t in (0.9, 0.7, 0.35, 0.1):
    tpr = sum(s >= t and a for s, a in zip(scores, y)) / p
    fpr = sum(s >= t and not a for s, a in zip(scores, y)) / n
    print('threshold', t, 'TPR', round(tpr, 2), 'FPR', round(fpr, 2))`,
      output: "pairwise 0.8889 9 pairs\nranks    0.8889\nthreshold 0.9 TPR 0.33 FPR 0.0\nthreshold 0.7 TPR 0.67 FPR 0.0\nthreshold 0.35 TPR 1.0 FPR 0.33\nthreshold 0.1 TPR 1.0 FPR 1.0",
      steps: ["Nine pairs of one positive and one negative are compared.", "Only the pair with the negative at 0.6 above the positive at 0.35 is out of order.", "The rank formula gives the same value without comparing pairs.", "The last lines are points on the ROC curve."] },
  practice: [
    { kind: "python", prompt: "Write `rates(y, scores, t)` returning `(tpr, fpr)` when predicting positive for `score >= t`.",
      starter: r`def rates(y, scores, t):
    return (0, 0)`,
      solution: r`def rates(y, scores, t):
    p = sum(y)
    n = len(y) - p
    tp = sum(1 for a, s in zip(y, scores) if a and s >= t)
    fp = sum(1 for a, s in zip(y, scores) if not a and s >= t)
    return (tp / p, fp / n)`,
      tests: r`y, s = [1, 0, 1, 0], [0.9, 0.8, 0.4, 0.1]
assert rates(y, s, 0.5) == (0.5, 0.5)
assert rates(y, s, 0.0) == (1.0, 1.0)
assert rates(y, s, 1.0) == (0.0, 0.0)` },
    { kind: "python", prompt: "Write `precision_at(y, scores, k)`: the share of positives among the k highest scores.",
      starter: r`def precision_at(y, scores, k):
    return sum(y[:k]) / k`,
      solution: r`def precision_at(y, scores, k):
    top = sorted(zip(scores, y), key=lambda t: -t[0])[:k]
    return sum(a for _, a in top) / k`,
      tests: r`y, s = [0, 1, 0, 1, 0], [0.2, 0.9, 0.8, 0.7, 0.1]
assert precision_at(y, s, 1) == 1.0
assert precision_at(y, s, 2) == 0.5
assert abs(precision_at(y, s, 3) - 2 / 3) < 1e-12` },
    { kind: "python", prompt: "`average_ranks(values)` should give tied values the mean of their positions (counting from 1). It gives them consecutive ranks. Fix it.", bug: true,
      starter: r`def average_ranks(values):
    order = sorted(range(len(values)), key=values.__getitem__)
    ranks = [0] * len(values)
    for pos, i in enumerate(order, 1):
        ranks[i] = pos
    return ranks`,
      solution: r`def average_ranks(values):
    order = sorted(range(len(values)), key=values.__getitem__)
    ranks = [0] * len(values)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and values[order[j + 1]] == values[order[i]]:
            j += 1
        for k in range(i, j + 1):
            ranks[order[k]] = (i + j) / 2 + 1
        i = j + 1
    return ranks`,
      tests: r`assert average_ranks([10, 30, 10, 20]) == [1.5, 4, 1.5, 3]
assert average_ranks([5, 5, 5]) == [2, 2, 2]
assert average_ranks([]) == []` },
  ],
  held: { kind: "python", prompt: "Write `gini(y, scores)` as `2 * AUC - 1`, returning `None` if only one class is present. Compare pairs, ties counting half.",
      starter: r`def gini(y, scores):
    return 0.0`,
      solution: r`def gini(y, scores):
    pos = [s for a, s in zip(y, scores) if a]
    neg = [s for a, s in zip(y, scores) if not a]
    if not pos or not neg:
        return None
    wins = sum((p > n) + 0.5 * (p == n) for p in pos for n in neg)
    return 2 * wins / (len(pos) * len(neg)) - 1`,
      tests: r`assert gini([0, 1], [0.1, 0.9]) == 1
assert gini([0, 1], [0.5, 0.5]) == 0
assert gini([1, 0], [0.1, 0.9]) == -1
assert gini([1, 1], [0.1, 0.9]) is None` },
  interview: [
    { q: "What does an AUC of 0.8 mean?",
      weak: "The model is 80% accurate.",
      strong: "Given a random positive and a random negative, the model scores the positive higher 80% of the time. It measures ranking across all thresholds, not accuracy and not calibration.",
      points: ["ranking probability", "threshold free", "not accuracy"],
      followups: [["Can a high AUC be useless?", "Yes with very rare positives, where precision at the working point is low, or when probabilities are badly calibrated and are used as such."], ["How do you compare two models?", "AUC on the same test set with a bootstrap interval of the difference, plus the metric at the operating point."], ["AUC of 0.3?", "The ranking is reversed; suspect a flipped label or sign."]] },
    { q: "ROC or precision-recall curve?",
      weak: "ROC always.",
      strong: "Precision-recall when positives are rare and what I act on matters; ROC when both classes and ranking overall matter.",
      points: ["imbalance", "purpose"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 5, Classification: ROC curve and AUC", "date": "24 December 2026"},
});
