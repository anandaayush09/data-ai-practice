import { c, r } from '../schema';
export default c({
  title: "Metrics for imbalance",
  depth: "working",
  understand: {
    what: "Precision, recall, F1, ROC AUC and precision-recall AUC, for when one class is rare.",
    why: "Predicting 'never fraud' is 99.9% accurate and useless.",
    how: "Read the confusion matrix. Precision is how many flagged are right; recall how many real ones are caught. Use PR AUC when positives are rare, and the metric at your operating point.",
    when: "Fraud, churn, disease, defects.",
    alternatives: "Expected cost per decision, which is closest to the business.",
    misleads: "ROC AUC can look high while most alerts are false. Precision depends on how common the positive class is, so it changes between populations.",
    code: r`precision = TP / (TP + FP)
recall    = TP / (TP + FN)`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `precision_recall(y, pred)` returning both, with 0.0 when a denominator is zero.",
      starter: r`import numpy as np
def precision_recall(y, pred):
    acc = (y == pred).mean()
    return acc, acc`,
      solution: r`import numpy as np
def precision_recall(y, pred):
    tp = int(((y == 1) & (pred == 1)).sum())
    p, a = int((pred == 1).sum()), int((y == 1).sum())
    return (tp / p if p else 0.0, tp / a if a else 0.0)`,
      tests: r`import numpy as np
y = np.array([1, 1, 0, 0, 0, 0])
assert precision_recall(y, np.array([1, 0, 1, 0, 0, 0])) == (0.5, 0.5)
assert precision_recall(y, np.zeros(6, int)) == (0.0, 0.0)` },
  ],
  interview: [{ q: "Which metric for a fraud model?", weak: "Accuracy.",
    strong: "Not accuracy. Precision and recall at the number of cases investigators can review, PR AUC to compare models, and ideally expected money saved after review cost.",
    points: ["accuracy misleads", "operating point", "business cost"] }],
  apply: [["Healthcare", "Screening where missing a case is costly."], ["Cybersecurity", "Alert triage."], ["Manufacturing", "Rare defect detection."]],
  cards: [["Which metric answers 'of the flagged, how many were real'?", "Precision."], ["Better than ROC AUC for very rare positives?", "PR AUC."]],
  more: "Hands-On Machine Learning: classification.",
});
