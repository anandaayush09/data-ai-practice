import { d, r } from '../../schema';
export default d({
  teach: "A model is **calibrated** when its probabilities mean what they say: of all cases scored 0.7, about 70% happen. Ranking well and being calibrated are different things.\n\n### When it matters\nExpected cost calculations, pricing, combining scores from several models, and anything shown to a person as a percentage.\n\n### How to check\nGroup predictions into bins and compare the average prediction with the actual rate in each: a **reliability curve**. A single summary is the **Brier score**, the mean squared gap between probability and outcome, or log loss. Both also reward better ranking, so a lower score alone does not prove better calibration.\n\n### Why models drift from it\nClass weighting and resampling shift probabilities. Boosted trees and support vector machines can push scores toward or away from the ends. A change in the base rate also breaks calibration.\n\n### How to fix it\nFit a small model from scores to outcomes on data **not used for training**:\n- **Platt scaling**: a logistic curve; fine with little data.\n- **Isotonic regression**: any rising step shape; needs more data.\nBoth keep the ranking, apart from ties.\n\n### Correcting for sampling\nIf negatives were downsampled by a known factor, the odds can be corrected with a formula instead of a fitted curve.\n\n### Keep checking\nCalibration decays as behaviour changes. Monitor the mean predicted against the mean actual, by segment as well as overall.\n\nUse bins with enough cases in each. With rare events, bins of equal size in rows work better than bins of equal width, because most predictions crowd near zero.\n\n### Common mistakes\n- Calibrating on the training data.\n- Assuming a high AUC implies good probabilities.\n- Empty or tiny bins read as signal.\n- Checking only the overall average, which can hide opposite errors.",
  example: { kind: "python",
      code: r`preds = [0.1, 0.1, 0.2, 0.2, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9]
actual = [0, 0, 0, 1, 1, 1, 1, 0, 0, 1]
for low, high in ((0, 0.5), (0.5, 1.01)):
    rows = [(p, a) for p, a in zip(preds, actual) if low <= p < high]
    print('bin', low, 'predicted', round(sum(p for p, _ in rows) / len(rows), 2), 'actual', round(sum(a for _, a in rows) / len(rows), 2), 'n', len(rows))
print('brier', round(sum((p - a) ** 2 for p, a in zip(preds, actual)) / len(preds), 3))`,
      output: "bin 0 predicted 0.15 actual 0.25 n 4\nbin 0.5 predicted 0.9 actual 0.67 n 6\nbrier 0.236",
      steps: ["Predictions are split into a low and a high group.", "The low group is slightly under-confident.", "The high group says 0.9 but happens about two times in three: over-confident.", "The Brier score summarises both."] },
  practice: [
    { kind: "choice", prompt: "A model has AUC 0.85 but predicts 0.3 for groups where 0.05 happens. What is needed?",
      options: ["Calibration on held-out data, keeping the ranking", "A different model, since the ranking is unusable", "A lower threshold, so that fewer cases are flagged", "More trees, so that the probabilities average out"],
      answer: [0], why: "Ranking and probability are separate; fix the second." },
    { kind: "python", prompt: "Write `brier(p, y)`: the mean squared difference.",
      starter: r`def brier(p, y):
    return 0.0`,
      solution: r`def brier(p, y):
    return sum((a - b) ** 2 for a, b in zip(p, y)) / len(p)`,
      tests: r`assert brier([1, 0], [1, 0]) == 0
assert brier([0.5, 0.5], [1, 0]) == 0.25` },
    { kind: "python", prompt: "Negatives were downsampled, keeping a fraction `keep` of them. This returns the model’s score unchanged. Correct it: odds must be multiplied by `keep`.", bug: true,
      starter: r`def correct(p, keep):
    return p`,
      solution: r`def correct(p, keep):
    odds = p / (1 - p) * keep
    return odds / (1 + odds)`,
      tests: r`assert abs(correct(0.5, 0.1) - 0.1 / 1.1) < 1e-9
assert abs(correct(0.3, 1) - 0.3) < 1e-9` },
  ],
  held: { kind: "python", prompt: "Write `calibration_gap(p, y)`: mean prediction minus actual rate.",
      starter: r`def calibration_gap(p, y):
    return 0`,
      solution: r`def calibration_gap(p, y):
    return sum(p) / len(p) - sum(y) / len(y)`,
      tests: r`assert abs(calibration_gap([0.9, 0.9], [1, 0]) - 0.4) < 1e-9
assert abs(calibration_gap([0.1, 0.1], [0, 1]) + 0.4) < 1e-9` },
  interview: [
    { q: "How would you check and fix calibration?",
      weak: "Check the accuracy.",
      strong: "Plot predicted against actual by bin on held-out data, look at Brier score or log loss, then fit Platt or isotonic on a separate set and check again, by segment too.",
      points: ["reliability curve", "separate data", "platt or isotonic"],
      followups: [["Platt or isotonic?", "Platt for small data and a sigmoid-shaped error; isotonic when there is plenty of data."], ["It was calibrated last quarter and is not now.", "The base rate or population moved; recalibrate or retrain and monitor the gap."], ["Is it calibrated within each group?", "Check separately: an overall match can hide one group too high and another too low."]] },
    { q: "Can a calibrated model be useless?",
      weak: "No.",
      strong: "Yes: predicting the base rate for everyone is calibrated but cannot separate cases.",
      points: ["base rate prediction", "need both"] },
  ],
  checked: {"source": "Hands-On Machine Learning with Scikit-Learn and PyTorch, chapter 3, Classification; calibration checked against scikit-learn user guide: Probability calibration", "url": "https://scikit-learn.org/stable/modules/calibration.html", "date": "24 December 2026"},
});
