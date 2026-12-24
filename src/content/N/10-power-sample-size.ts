import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Power and sample size",
  depth: "working",
  level: { da: 2 },
  understand: {
    what: "Power is the chance a test detects an effect of a given size if it exists. Sample size is chosen to reach it, commonly 80% power at a 5% threshold.",
    why: "An underpowered test wastes weeks and ends in no decision, or in an exaggerated winner.",
    how: "Choose the baseline and the smallest effect worth acting on. Sample size grows with the square of one over that effect: half the effect needs about four times the users.",
    when: "Before starting any experiment.",
    misleads: "Computing power afterwards from the observed effect adds nothing: it only restates the p-value.",
    code: r`from statsmodels.stats.power import NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize
es = proportion_effectsize(0.12, 0.10)
print(NormalIndPower().solve_power(es, alpha=0.05, power=0.8))`,
  },
  practice: [{ kind: "python", prompt: "Write `per_group(p1, p2, alpha=0.05, power=0.8)` for a two-sided test of two proportions, rounded up: `n = (z_a·sqrt(2·p̄(1−p̄)) + z_b·sqrt(p1(1−p1)+p2(1−p2)))² / (p2−p1)²`, where p̄ is the average of p1 and p2.",
    starter: r`from statistics import NormalDist
from math import ceil

def per_group(p1, p2, alpha=0.05, power=0.8):
    return 1000`,
    solution: r`from statistics import NormalDist
from math import ceil

def per_group(p1, p2, alpha=0.05, power=0.8):
    z = NormalDist().inv_cdf
    za, zb = z(1 - alpha / 2), z(power)
    p = (p1 + p2) / 2
    top = za * (2 * p * (1 - p)) ** 0.5 + zb * (p1 * (1 - p1) + p2 * (1 - p2)) ** 0.5
    return ceil(top ** 2 / (p2 - p1) ** 2)`,
    tests: r`assert per_group(0.10, 0.12) == 3841
assert per_group(0.10, 0.11) > 3.8 * per_group(0.10, 0.12)
assert per_group(0.10, 0.12, power=0.9) > per_group(0.10, 0.12)` }],
  interview: [{ q: "How long should an A/B test run?", weak: "Until it becomes significant.",
    strong: "I work out the sample per group from the baseline rate, the smallest lift worth shipping, the significance level and power, then divide by eligible daily traffic. I round up to whole weeks to cover weekday patterns and fix the end date in advance.",
    points: ["minimum effect worth detecting", "traffic to days", "full weeks", "fixed in advance"] }],
  apply: [["E-commerce", "Whether a small store has enough traffic to test at all."], ["Healthcare", "Patients needed for a new reminder system."], ["Education", "Students needed to compare two lesson formats."]],
  cards: [["Halving the detectable effect needs how much more data?", "About four times."], ["What is power?", "The chance of detecting a real effect of the chosen size."]],
  more: "Evan Miller's sample size calculator; Trustworthy Online Controlled Experiments.",
});
