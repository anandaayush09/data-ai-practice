import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Multiple testing and peeking",
  depth: "working",
  level: { da: 2 },
  understand: {
    what: "Each extra test or early look is another chance for a false positive. Twenty independent tests at 5% give about a 64% chance of at least one.",
    why: "Dashboards with many metrics and daily checks of a running test create winners out of noise.",
    how: "Name one primary metric. Bonferroni divides the threshold by the number of tests. Benjamini-Hochberg controls the share of false discoveries: sort the p-values and keep all up to the largest k with p(k) ≤ (k/m)·q. For early looks, use a sequential method.",
    when: "Many metrics, many segments, or any test someone watches daily.",
    misleads: "Finding one significant segment after slicing twenty ways and presenting only that one.",
    code: r`print(1 - 0.95 ** 20)  # 0.64`,
  },
  practice: [
    { kind: "python", prompt: "Write `bh(pvalues, q=0.05)` returning a list of booleans, `True` where Benjamini-Hochberg rejects, in the original order.",
      starter: r`def bh(pvalues, q=0.05):
    return [p < q for p in pvalues]`,
      solution: r`def bh(pvalues, q=0.05):
    m = len(pvalues)
    ranked = sorted(pvalues)
    cut = max((p for k, p in enumerate(ranked, 1) if p <= k / m * q), default=-1)
    return [p <= cut for p in pvalues]`,
      tests: r`assert bh([0.001, 0.04, 0.03, 0.2]) == [True, False, False, False]
assert bh([0.01, 0.02, 0.03, 0.04]) == [True] * 4
assert bh([0.021, 0.5, 0.02]) == [True, False, True]
assert bh([0.9]) == [False]` },
    { kind: "choice", prompt: "A colleague checks a test every morning and stops the first day p < 0.05. What happens?", options: ["The false positive rate is well above 5%", "Nothing, because only the p-value on the day they stop is ever counted", "The estimated lift at stopping tends to be too high", "Power falls to zero"], answer: [0, 2], why: "Every look is another chance to cross the line by luck." },
  ],
  interview: [{ q: "Your experiment shows no overall effect but a significant lift for one segment. What do you say?", weak: "Ship it to that segment.",
    strong: "Treat it as a hypothesis. With many segments some will look significant by chance, unless that segment was named in advance. I would correct for the number of looks, check there is a plausible reason, and confirm with a follow-up test.",
    points: ["multiple comparisons", "pre-registered or not", "plausible mechanism", "confirm"] }],
  apply: [["E-commerce", "Twelve metrics on one checkout test."], ["Healthcare", "Screening many biomarkers."], ["Cybersecurity", "Thousands of anomaly checks a day need a stricter bar."]],
  cards: [["Chance of a false positive in 20 tests at 5%?", "About 64%."], ["Bonferroni threshold for 10 tests at 0.05?", "0.005."]],
  more: "Practical Statistics for Data Scientists, chapter 3.",
});
