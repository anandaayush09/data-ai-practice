import { d, r } from '../../schema';
export default d({
  teach: "When the class you care about is rare, accuracy rewards a model that ignores it. Choose measures that look at the rare class.\n\n### The confusion matrix\nTrue and false positives and negatives. Everything else comes from these four.\n\n- **Precision**: of those flagged, how many were real.\n- **Recall**: of the real ones, how many were flagged.\n- **F1**: their harmonic mean, when both matter equally, which is rarely exactly true.\n\n### Curves\nThe **precision-recall** curve shows the trade-off as the threshold moves. Its baseline is the positive rate, so 0.3 can be excellent when positives are 1%. ROC AUC can look high while most alarms are false.\n\n### At capacity\nIf only 100 cases can be reviewed, report precision and recall in the top 100.\n\n### Handling imbalance\nUsually first: keep the data, train normally and **move the threshold**. Class weights help some models. Over- or under-sampling changes the probabilities, which then need correcting, and must happen inside the training folds only.\n\n### Money\nTurn the matrix into cost: a missed fraud and a blocked honest customer have different prices. That is often the clearest way to compare models.\n\nReport the counts beside the rates. A statement such as 80 of 100 frauds caught with 320 honest payments held is understood by everyone, while a precision of 0.2 is not. Give the figures at two thresholds so the trade is visible.\n\n### Common mistakes\n- Reporting accuracy alone.\n- Resampling the test set, so the measured precision is fiction.\n- Tuning the threshold on the test set.\n- Forgetting that the positive rate can change in production, which changes precision.",
  example: { kind: "python",
      code: r`def report(tp, fp, fn, tn):
    n = tp + fp + fn + tn
    precision = tp / (tp + fp) if tp + fp else 0
    recall = tp / (tp + fn)
    print(f'accuracy {(tp + tn) / n:.3f} precision {precision:.3f} recall {recall:.3f}')
report(0, 0, 100, 9900)
report(80, 320, 20, 9580)`,
      output: "accuracy 0.990 precision 0.000 recall 0.000\naccuracy 0.966 precision 0.200 recall 0.800",
      steps: ["The data has 100 frauds in 10,000 payments.", "Flagging nothing scores 99% accuracy and finds no fraud.", "The second model has lower accuracy and finds 80 of the 100.", "One in five of its alarms is real, which may or may not be affordable."] },
  practice: [
    { kind: "choice", prompt: "With 1% positives, what precision does random flagging achieve?",
      options: ["About 1%, the share of positives in the data", "About 50%, as for any guess between two classes", "About 99%, since most of the cases are negative", "It cannot be known without choosing a threshold"],
      answer: [0], why: "That is the baseline of the precision-recall curve." },
    { kind: "python", prompt: "Write `f1(precision, recall)`, returning 0 when both are 0.",
      starter: r`def f1(precision, recall):
    return (precision + recall) / 2`,
      solution: r`def f1(precision, recall):
    total = precision + recall
    return 2 * precision * recall / total if total else 0`,
      tests: r`assert f1(1, 1) == 1
assert abs(f1(0.5, 1) - 2 / 3) < 1e-9
assert f1(0, 0) == 0` },
    { kind: "python", prompt: "This recall divides by the number flagged. Fix it; return 0 if there are no positives.", bug: true,
      starter: r`def recall(y, pred):
    hit = sum(1 for a, b in zip(y, pred) if a and b)
    return hit / max(1, sum(pred))`,
      solution: r`def recall(y, pred):
    hit = sum(1 for a, b in zip(y, pred) if a and b)
    return hit / sum(y) if sum(y) else 0`,
      tests: r`assert recall([1, 1, 1, 0], [1, 0, 0, 1]) == 1 / 3
assert recall([0, 0], [1, 1]) == 0` },
  ],
  held: { kind: "python", prompt: "Write `cost(y, pred, fp_cost, fn_cost)`: the total cost of the errors.",
      starter: r`def cost(y, pred, fp_cost, fn_cost):
    return 0`,
      solution: r`def cost(y, pred, fp_cost, fn_cost):
    return sum(fp_cost if p and not a else fn_cost if a and not p else 0 for a, p in zip(y, pred))`,
      tests: r`assert cost([1, 0, 1, 0], [0, 1, 1, 0], 5, 100) == 105
assert cost([0], [0], 1, 1) == 0` },
  interview: [
    { q: "How do you handle a heavily imbalanced dataset?",
      weak: "Oversample until it is balanced.",
      strong: "Choose a metric for the rare class, keep the test set untouched, train with weights if useful, and set the threshold from costs or capacity. Resampling is optional and only inside training.",
      points: ["right metric", "threshold", "resample only train"],
      followups: [["What does resampling do to probabilities?", "It shifts them to the new class share, so they must be recalibrated."], ["Very few positives in total.", "Use simple models, cross-validation with intervals, and consider anomaly detection or collecting more labels."], ["Precision or recall first?", "Whichever error costs more; I state the trade at two or three thresholds."]] },
    { q: "PR AUC or ROC AUC?",
      weak: "ROC, it is standard.",
      strong: "PR when positives are rare and false alarms matter; ROC to compare ranking across different class balances.",
      points: ["rare positives", "false alarms"] },
  ],
  checked: {"source": "Hands-On Machine Learning with Scikit-Learn and PyTorch, chapter 3, Classification: precision, recall and the ROC curve", "date": "24 December 2026"},
});
