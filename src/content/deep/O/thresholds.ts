import { d, r } from '../../schema';
export default d({
  teach: "A classifier gives a score. The **threshold** turns it into a decision, and the best one depends on what the errors cost, not on the model.\n\n### From costs\nIf a false positive costs `a` and a miss costs `b`, and the scores are true probabilities, act when the probability exceeds `a / (a + b)`. With a miss nine times worse than a false alarm, that is 0.1.\n\n### From data\nWhen scores are not calibrated, try each threshold on a **validation** set, add up the cost, and take the lowest. Then report that threshold's result on the untouched test set.\n\n### From capacity\nIf a team reviews 200 cases a day, the threshold is whatever lets 200 through. Watch it: as volumes change, a fixed threshold gives a different number.\n\n### More than two outcomes\nOften three bands work better than two: approve automatically, send to a person, reject. The middle band is where the model is unsure.\n\n### Value can vary per case\nA large transaction justifies a lower threshold than a small one, so compare expected cost per case: probability times amount against the cost of checking.\n\n### After release\nBase rates drift. Track the share flagged and the precision of reviewed cases, and revisit the threshold on a schedule.\n\nWrite the chosen threshold and the reason for it next to the model version. When someone asks months later why a case was held, the answer should not depend on memory.\n\n### Common mistakes\n- Leaving it at 0.5 by default.\n- Choosing it on the test set.\n- Using uncalibrated scores in a cost formula.\n- Never telling the business that a threshold is their choice about risk.",
  example: { kind: "python",
      code: r`cases = [(0.05, 0), (0.15, 0), (0.2, 1), (0.4, 0), (0.6, 1), (0.9, 1)]
FP, FN = 1, 5
for t in (0.1, 0.17, 0.5, 0.95):
    fp = sum(1 for p, y in cases if p >= t and not y)
    fn = sum(1 for p, y in cases if p < t and y)
    print(f't={t}: false alarms {fp}, misses {fn}, cost {fp * FP + fn * FN}')
print('rule for calibrated scores:', round(FP / (FP + FN), 3))`,
      output: "t=0.1: false alarms 2, misses 0, cost 2\nt=0.17: false alarms 1, misses 0, cost 1\nt=0.5: false alarms 0, misses 1, cost 5\nt=0.95: false alarms 0, misses 3, cost 15\nrule for calibrated scores: 0.167",
      steps: ["A miss costs five times a false alarm.", "Each threshold trades one error for the other.", "The cheapest threshold here is far below 0.5.", "The formula gives a threshold near one sixth, agreeing with the search."] },
  practice: [
    { kind: "choice", prompt: "A false alarm costs 100 and a miss costs 900, with calibrated scores. Where is the threshold?",
      options: ["At a probability of 0.1", "At a probability of 0.5", "At a probability of 0.9", "At a probability of 0.01"],
      answer: [0], why: "100 / (100 + 900) = 0.1." },
    { kind: "python", prompt: "Write `threshold_for_capacity(scores, capacity)`: the lowest threshold `t` among the scores such that no more than `capacity` scores are >= t, or None.",
      starter: r`def threshold_for_capacity(scores, capacity):
    return 0.5`,
      solution: r`def threshold_for_capacity(scores, capacity):
    ok = [t for t in set(scores) if sum(s >= t for s in scores) <= capacity]
    return min(ok) if ok else None`,
      tests: r`assert threshold_for_capacity([0.9, 0.7, 0.7, 0.2], 3) == 0.7
assert threshold_for_capacity([0.9, 0.7, 0.7, 0.2], 2) == 0.9
assert threshold_for_capacity([0.5, 0.5], 1) is None` },
    { kind: "python", prompt: "`band(p, low, high)` should return \"approve\" below low, \"reject\" at or above high and \"review\" between. The boundaries are wrong. Fix it.", bug: true,
      starter: r`def band(p, low, high):
    if p <= low:
        return 'approve'
    if p > high:
        return 'reject'
    return 'review'`,
      solution: r`def band(p, low, high):
    if p < low:
        return 'approve'
    if p >= high:
        return 'reject'
    return 'review'`,
      tests: r`assert band(0.2, 0.2, 0.8) == 'review'
assert band(0.8, 0.2, 0.8) == 'reject'
assert band(0.19, 0.2, 0.8) == 'approve'` },
  ],
  held: { kind: "python", prompt: "Write `worth_checking(p, amount, check_cost)`: True if the expected loss exceeds the cost of checking.",
      starter: r`def worth_checking(p, amount, check_cost):
    return p > 0.5`,
      solution: r`def worth_checking(p, amount, check_cost):
    return p * amount > check_cost`,
      tests: r`assert worth_checking(0.02, 10000, 50)
assert not worth_checking(0.6, 50, 50)` },
  interview: [
    { q: "How do you explain a threshold to a business owner?",
      weak: "It is a technical setting.",
      strong: "As a choice between two mistakes: at each level, how many cases are flagged, how many are real, how many are missed and what that costs. They choose; I recommend with the cost figures.",
      points: ["two errors", "volumes and money", "their decision"],
      followups: [["Costs are unknown.", "Show a range and the threshold under each; often the choice is stable."], ["The share flagged doubled this week.", "Check the score distribution and the data feeding it before moving the threshold."], ["Different segments, different thresholds?", "Possible if costs differ, but check fairness and legal limits."]] },
    { q: "Does changing the threshold change AUC?",
      weak: "Yes.",
      strong: "No: AUC describes the ranking across all thresholds.",
      points: ["ranking unchanged", "all thresholds"] },
  ],
  checked: {"source": "Hands-On Machine Learning with Scikit-Learn and PyTorch, chapter 3, Classification: the precision and recall trade-off", "date": "24 December 2026"},
});
