import { c, r } from '../schema';
export default c({
  title: "Sample size and stop rules",
  depth: "working",
  understand: {
    what: "The number of units needed to detect a chosen minimum effect with a given false positive rate and power.",
    why: "Too small and you miss real effects and overstate the ones you find.",
    how: "Pick the baseline, the smallest effect worth acting on, alpha (often 0.05) and power (often 0.8). For proportions use the formula below, then turn it into days and round up to whole weeks.",
    when: "Before starting any test.",
    alternatives: "Sequential designs that allow planned looks.",
    misleads: "Halving the effect you want to detect needs about four times the sample. A guessed baseline that is wrong changes everything.",
    code: r`n per group = (z_alpha/2 + z_power)^2 * (p1(1-p1) + p2(1-p2)) / (p2 - p1)^2`,
  },
  practice: [
    { kind: "python", packages: ["scipy"], prompt: "Write `per_group(p1, p2, alpha=0.05, power=0.8)` returning the users needed per group, rounded up.",
      starter: r`def per_group(p1, p2, alpha=0.05, power=0.8):
    return 1000`,
      solution: r`from math import ceil
from scipy.stats import norm
def per_group(p1, p2, alpha=0.05, power=0.8):
    z = norm.ppf(1 - alpha / 2) + norm.ppf(power)
    return ceil(z**2 * (p1 * (1 - p1) + p2 * (1 - p2)) / (p2 - p1)**2)`,
      tests: r`assert per_group(0.10, 0.12) == 3839
assert per_group(0.10, 0.11) > 3.8 * per_group(0.10, 0.12)
assert per_group(0.10, 0.12, power=0.9) > per_group(0.10, 0.12)` },
  ],
  interview: [{ q: "How long should this test run?", weak: "Until the result is significant.",
    strong: "I compute the sample from baseline, minimum effect, alpha and power, divide by eligible traffic, and round up to full weeks. If that is months, I test a bigger change, use a more sensitive metric or variance reduction, or decide not to test.",
    points: ["inputs to sample size", "traffic to days", "whole weeks", "options when too long"] }],
  apply: [["E-commerce", "Sizing a checkout test."], ["Healthcare", "A reminder study with few patients."], ["Developer tools", "A change with low weekly users."]],
  cards: [["Four inputs to sample size?", "Baseline, minimum effect, alpha, power."], ["What is power?", "The chance of detecting the effect if it is real."]],
  more: "Practical Statistics: power and sample size.",
});
