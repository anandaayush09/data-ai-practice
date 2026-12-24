import { d, r } from '../../schema';
export default d({
  teach: "Three numbers are used constantly to monitor risk and classification models.\n\n### Gini\n`Gini = 2 * AUC - 1`. It measures how well the score ranks: 0 is random, 1 perfect. It does not depend on a threshold.\n\n### KS\nSort by score and compare the cumulative share of positives with that of negatives. **KS** is the largest gap between the two curves. It tells you the score that separates the groups best.\n\n### PSI\nThe **population stability index** compares a distribution now with a reference, usually the development sample. For each bin: `(actual% - expected%) * ln(actual% / expected%)`, summed. A common reading: below 0.1 little change, 0.1 to 0.25 worth looking at, above 0.25 significant. These are conventions, not laws.\n\n### What PSI does not say\nIt says the inputs or scores moved, not that the model is worse. A new marketing channel can change the mix while ranking stays good. Performance needs outcomes, which may arrive months later.\n\n### Using them together\nWatch PSI of the score and main features weekly. When it moves, find which features moved. Watch Gini and KS by cohort as outcomes mature, and calibration of the default rate.\n\n### Edge cases\nEmpty bins make PSI infinite; use a small floor. Small samples make every number noisy.\n\nKeep the reference sample fixed and written down. Comparing each month with the month before hides slow movement, because every step looks small while the total change becomes large.\n\n### Common mistakes\n- Retraining automatically on a PSI alarm.\n- Changing bins between reports.\n- Reading a single month as a trend.",
  example: { kind: "python",
      code: r`import math
expected = [0.2, 0.3, 0.3, 0.2]
actual = [0.1, 0.25, 0.35, 0.3]
total = 0
for i, (e, a) in enumerate(zip(expected, actual)):
    part = (a - e) * math.log(a / e)
    total += part
    print(f'band {i}: {e:.2f} -> {a:.2f} adds {part:.3f}')
print('PSI', round(total, 3))`,
      output: "band 0: 0.20 -> 0.10 adds 0.069\nband 1: 0.30 -> 0.25 adds 0.009\nband 2: 0.30 -> 0.35 adds 0.008\nband 3: 0.20 -> 0.30 adds 0.041\nPSI 0.127",
      steps: ["Four score bands are compared with the development sample.", "Each band contributes according to how much it moved.", "The first and last bands moved most in relative terms.", "The total is in the range that asks for a look."] },
  practice: [
    { kind: "choice", prompt: "AUC is 0.80. What is the Gini coefficient?",
      options: ["0.60", "0.80", "0.40", "0.20"],
      answer: [0], why: "2 × 0.80 − 1." },
    { kind: "python", prompt: "Write `ks(y, scores)`: the largest gap between the cumulative share of positives and of negatives, going from the highest score down, grouping equal scores.",
      starter: r`def ks(y, scores):
    return 0.0`,
      solution: r`def ks(y, scores):
    p = sum(y)
    n = len(y) - p
    best = 0
    for t in set(scores):
        tp = sum(1 for a, s in zip(y, scores) if a and s >= t)
        fp = sum(1 for a, s in zip(y, scores) if not a and s >= t)
        best = max(best, abs(tp / p - fp / n))
    return best`,
      tests: r`assert ks([1, 1, 0, 0], [0.9, 0.8, 0.2, 0.1]) == 1
assert ks([1, 0], [0.5, 0.5]) == 0` },
    { kind: "python", prompt: "This PSI crashes when a bin is empty. Use a floor of 0.0001 for both shares.", bug: true,
      starter: r`import math

def psi(expected, actual):
    return sum((a - e) * math.log(a / e) for e, a in zip(expected, actual))`,
      solution: r`import math

def psi(expected, actual):
    out = 0
    for e, a in zip(expected, actual):
        e, a = max(e, 0.0001), max(a, 0.0001)
        out += (a - e) * math.log(a / e)
    return out`,
      tests: r`assert abs(psi([0.5, 0.5], [0.5, 0.5])) < 1e-12
assert psi([0.5, 0.5], [1.0, 0.0]) > 1` },
  ],
  held: { kind: "python", prompt: "Write `shares(counts)`: counts per bin as shares of the total.",
      starter: r`def shares(counts):
    return counts`,
      solution: r`def shares(counts):
    total = sum(counts)
    return [c / total for c in counts]`,
      tests: r`assert shares([1, 3]) == [0.25, 0.75]
assert shares([5]) == [1.0]` },
  interview: [
    { q: "Gini dropped from 0.55 to 0.45 in three months. What do you do?",
      weak: "Retrain immediately.",
      strong: "Check the sample size and outcome maturity, then data pipelines, then which segments and features changed, compare with PSI, and decide between fixing data, recalibrating or retraining with a challenger.",
      points: ["is it real", "find the cause", "then retrain"],
      followups: [["PSI is high but Gini is stable.", "The mix moved but ranking holds; check calibration and keep watching."], ["Outcomes take a year.", "Use early delinquency as a proxy and monitor inputs meanwhile."], ["Who must know?", "The model owner and risk committee under the monitoring policy, with the planned action."]] },
    { q: "What does KS tell you that AUC does not?",
      weak: "Nothing.",
      strong: "The single point of greatest separation and the score at which it happens.",
      points: ["maximum gap", "at a score"] },
  ],
  checked: {"source": "ML Resource, Part II: classical machine learning; formulas verified by the tests", "date": "24 December 2026"},
});
