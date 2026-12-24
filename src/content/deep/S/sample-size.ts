import { d, r } from '../../schema';
export default d({
  teach: "Sample size turns a wish, \"see if it works\", into a plan with a date. Do it before the test.\n\n### The inputs\nThe **baseline** of the metric, from recent data for the same population. The **smallest effect worth acting on**. The **significance level**, commonly 0.05 two-sided. The **power**, commonly 0.8.\n\nFor two proportions the usual formula is `n = (z_a*sqrt(2*p*(1-p)) + z_b*sqrt(p1*(1-p1) + p2*(1-p2)))**2 / (p2-p1)**2` per group, with `p` the average of the two rates, `z_a` 1.96 and `z_b` 0.84. For a quick check use `16 * p * (1-p) / effect**2`.\n\nFor an average such as revenue, replace `p * (1-p)` with the variance. A few very large orders raise that variance a great deal, which is why revenue tests need far more users than conversion tests. Capping extreme values, decided in advance, reduces it.\n\n### From users to a date\nTotal users needed divided by **eligible** users per day. Count new eligible users: a returning user is not a second sample. Round up to full weeks, and consider a minimum of one or two weeks even when the arithmetic says two days, so that novelty and weekly habits have time to show.\n\n### Unequal splits and many arms\nA 90/10 split needs far more total users than 50/50 for the same power. Each extra variant needs its own group, and a correction for the extra comparisons.\n\n### Stop rule\nStop at the planned size. If you want to look earlier, choose a sequential method before starting.\n\n### Common mistakes\nUsing a baseline from a different page, mixing absolute and relative effects, and extending a test until it becomes significant.",
  example: { kind: "python",
      code: r`from math import sqrt, ceil
from statistics import NormalDist
def per_group(p1, p2, alpha=0.05, power=0.8):
    za = NormalDist().inv_cdf(1 - alpha / 2)
    zb = NormalDist().inv_cdf(power)
    p = (p1 + p2) / 2
    top = za * sqrt(2 * p * (1 - p)) + zb * sqrt(p1 * (1 - p1) + p2 * (1 - p2))
    return ceil((top / (p2 - p1)) ** 2)
n = per_group(0.10, 0.11)
print('per group', n)
print('rule of 16', ceil(16 * 0.105 * 0.895 / 0.01 ** 2))
print('days at 3000 a day', ceil(2 * n / 3000), '-> whole weeks:', ceil(2 * n / 3000 / 7))
print('at power 0.9', per_group(0.10, 0.11, power=0.9))`,
      output: "per group 14751\nrule of 16 15036\ndays at 3000 a day 10 -> whole weeks: 2\nat power 0.9 19747",
      steps: ["Detecting a move from 10% to 11% needs roughly fifteen thousand users per group.", "The rule of 16 gives a close figure with no special functions.", "At 3,000 eligible users a day this is planned as whole weeks.", "Asking for 90% power instead of 80% needs about a third more users."] },
  practice: [
    { kind: "choice", prompt: "With the same total traffic, which split gives the most power for one variant against control?",
      options: ["50/50", "90/10", "80/20", "It makes no difference"],
      answer: [0], why: "The uncertainty of a difference is smallest when both groups are the same size." },
    { kind: "python", prompt: "Write `unequal_total(n_equal_total, share)`: the total needed when a fraction `share` goes to treatment, given the total needed at 50/50. The factor is `0.25 / (share * (1 - share))`; round up.",
      starter: r`def unequal_total(n_equal_total, share):
    return n_equal_total`,
      solution: r`import math
def unequal_total(n_equal_total, share):
    return math.ceil(n_equal_total * 0.25 / (share * (1 - share)) - 1e-9)`,
      tests: r`assert unequal_total(1000, 0.5) == 1000
assert unequal_total(900, 0.1) == 2500
assert unequal_total(1000, 0.2) == 1563` },
    { kind: "python", prompt: "`weeks(total, daily_visits, new_share)` should count only new eligible users each day: `daily_visits * new_share`. It counts every visit. Fix it; round up to whole weeks.", bug: true,
      starter: r`import math
def weeks(total, daily_visits, new_share):
    return math.ceil(total / daily_visits / 7)`,
      solution: r`import math
def weeks(total, daily_visits, new_share):
    return math.ceil(total / (daily_visits * new_share) / 7)`,
      tests: r`assert weeks(28000, 4000, 0.25) == 4
assert weeks(7000, 1000, 1.0) == 1
assert weeks(7001, 1000, 1.0) == 2` },
  ],
  held: { kind: "python", prompt: "Write `n_mean(sd, effect)` with the rule of 16 for an average: users per group to detect a difference of `effect`, rounded up.",
      starter: r`def n_mean(sd, effect):
    return 16`,
      solution: r`import math
def n_mean(sd, effect):
    return math.ceil(16 * sd ** 2 / effect ** 2)`,
      tests: r`assert n_mean(50, 5) == 1600
assert n_mean(900, 20) == 32400` },
  interview: [
    { q: "Your test needs 8 weeks and the team wants it in 2. Options?",
      weak: "Lower the significance level until it fits.",
      strong: "Raise the detectable effect and say so, move to a nearer and less noisy metric, include only affected users, reduce variance with pre-test behaviour, or test a bolder change. Raising alpha or lowering power is possible if stated openly as more risk.",
      points: ["change the question or the variance", "be open about risk"],
      followups: [["Why does capping revenue help?", "It lowers variance driven by a few huge orders; the cap must be set before looking."], ["Can you pool two similar pages?", "Only if the effect should be the same and both use one definition."], ["Can you run longer and keep checking?", "Not with a fixed test; use a sequential design chosen in advance."]] },
    { q: "Why is a revenue test slower than a conversion test?",
      weak: "Revenue is harder to record.",
      strong: "Revenue per user has a very high variance, many zeros and a few large values, so the noise around the average is large compared with a realistic lift.",
      points: ["high variance", "heavy tail"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 3, Power and Sample Size", "date": "24 December 2026"},
});
