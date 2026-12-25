import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Confidence intervals",
  depth: "working",
  understand: {
    what: "A range of plausible values for a quantity, built by a method that captures the true value in a stated share of repeated studies, often 95%.",
    why: "It shows both the size of an effect and how sure you can be.",
    how: "Estimate ± critical value × standard error. For a proportion with a large sample: p ± 1.96 × sqrt(p(1−p)/n). Use the Wilson interval for small samples or rates near 0 or 1.",
    when: "With every estimate that will drive a decision.",
    misleads: "A 95% interval does not mean a 95% chance that the true value is inside this particular one. And it covers sampling noise only, not bias.",
    code: r`p, n = 40 / 200, 200
half = 1.96 * (p * (1 - p) / n) ** 0.5
print(p - half, p + half)  # 0.145 0.255`,
  },
  practice: [
    { kind: "python", packages: ["scipy"], prompt: "Write `proportion_ci(successes, n)` returning `(low, high)`, the 95% normal-approximation interval.",
      starter: r`def proportion_ci(successes, n):
    p = successes / n
    return p, p`,
      solution: r`def proportion_ci(successes, n):
    p = successes / n
    half = 1.96 * (p * (1 - p) / n) ** 0.5
    return p - half, p + half`,
      tests: r`from scipy import stats
for s, n in ((40, 200), (500, 1000)):
    low, high = stats.norm.interval(0.95, loc=s / n, scale=(s / n * (1 - s / n) / n) ** 0.5)
    a, b = proportion_ci(s, n)
    assert abs(a - low) < 1e-4 and abs(b - high) < 1e-4` },
    { kind: "choice", prompt: "A change lifts conversion by 0.4 points, 95% interval −0.3 to 1.1. What can you say?", options: ["The data is compatible with no effect and with a useful gain", "The change has no effect", "The change certainly helps, because the estimate is above zero", "A longer test or larger sample would narrow the range"], answer: [0, 3], why: "An interval including zero is not proof of no effect." },
  ],
  interview: [{ q: "What does a 95% confidence interval mean?", weak: "There is a 95% chance the true value is in it.",
    strong: "If we repeated the sampling many times and built an interval each time, about 95% of those intervals would contain the true value. In practice I read it as the range of values reasonably consistent with the data, assuming the sampling was sound.",
    points: ["property of the method", "plausible range", "assumes unbiased sampling"] }],
  apply: [["E-commerce", "Range for the lift of a new checkout."], ["Healthcare", "Uncertainty on a readmission rate."], ["Education", "Pass rate of a small class with its range."]],
  cards: [["What makes an interval narrower?", "More data, less variation, or lower confidence."], ["An interval for a difference includes zero: meaning?", "No difference is still plausible."]],
  more: "Practical Statistics for Data Scientists, chapter 2.",
});
