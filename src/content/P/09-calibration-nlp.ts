import { c, r } from '../schema';
export default c({
  title: "Model calibration in NLP",
  depth: "working",
  understand: {
    what: "Making a predicted probability match how often the model is right.",
    why: "Thresholds, handoffs and risk decisions rely on it.",
    how: "Plot reliability on held-out data; fit temperature scaling, which divides logits by one number learned on validation.",
    when: "Whenever a confidence score drives an action.",
    misleads: "Neural networks are often overconfident; accuracy can be high while probabilities are wrong. Calibration can break under new data.",
  },
  practice: [
    { kind: "python", prompt: "Write `ece(confidences, correct, bins=10)`: weighted mean of |accuracy - mean confidence| over equal-width bins.", 
      starter: r`def ece(confidences, correct, bins=10):
    return 0.0`,
      solution: r`def ece(confidences, correct, bins=10):
    total = 0
    for b in range(bins):
        idx = [i for i, c in enumerate(confidences) if min(int(c * bins), bins - 1) == b]
        if idx:
            acc = sum(correct[i] for i in idx) / len(idx)
            conf = sum(confidences[i] for i in idx) / len(idx)
            total += len(idx) * abs(acc - conf)
    return total / len(confidences)`,
      tests: r`assert abs(ece([0.95] * 10, [1] * 5 + [0] * 5) - 0.45) < 1e-9
assert ece([1.0, 1.0], [1, 1]) == 0` },
  ],
  interview: [{ q: "Your classifier says 0.99 but is often wrong. What do you do?", weak: "Raise the threshold.",
    strong: "Measure calibration with a reliability plot or ECE, apply temperature scaling on validation data, recheck on a separate set, then choose thresholds.",
    points: ["measure", "temperature scaling", "held-out"] }],
  apply: [["Healthcare", "When to hand to a clinician."], ["Banking", "Auto-approval thresholds."], ["Customer support", "When to escalate."]],
  cards: [["Does temperature scaling change the predicted class?", "No."], ["What is ECE?", "Average gap between confidence and accuracy across bins."]],
  more: "Your learning notes on calibration.",
});
