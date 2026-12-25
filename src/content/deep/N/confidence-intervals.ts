import { d, r } from '../../schema';
export default d({
  teach: "An estimate without a range invites people to treat noise as fact. A confidence interval gives the values reasonably consistent with the data.\n\n### Building one\nMany intervals are `estimate ± critical value * standard error`. For 95% with a large sample the critical value is 1.96. For a mean from a small sample use the t distribution, whose value is larger.\n\nFor a proportion the simple form is `p ± 1.96 * sqrt(p * (1 - p) / n)`. It behaves badly with few observations or rates near 0 or 1: with 0 successes it claims certainty. The **Wilson** interval stays sensible there.\n\n### What 95% means\nIt describes the method. If you repeated the study many times, about 95% of the intervals built this way would contain the true value. It is not a 95% probability that this particular interval contains it.\n\n### Reading a difference\nFor a change, look at the interval of the difference itself. If it includes zero, the data does not rule out no effect. It does not prove there is none: compare the whole range with the smallest effect that would matter. An interval from -0.1 to 0.1 points says any effect is tiny. One from -2 to 3 says you do not know.\n\nTwo separate intervals that overlap do not show that two groups are equal; the difference can still be clear.\n\n### Width\nWidth shrinks with the square root of the sample size, grows with variability, and grows if you ask for more confidence.\n\n### What it leaves out\nThe interval covers random sampling variation only. It says nothing about a biased sample, a broken tracker, a novelty effect or a badly chosen metric.\n\n### Common mistakes\nHiding the interval, reading \"includes zero\" as \"no effect\", and quoting many decimals on a wide range.",
  example: { kind: "python",
      code: r`from math import sqrt
def wald(x, n, z=1.96):
    p = x / n
    h = z * sqrt(p * (1 - p) / n)
    return (round(p - h, 3), round(p + h, 3))
def wilson(x, n, z=1.96):
    p = x / n
    mid = (p + z * z / (2 * n)) / (1 + z * z / n)
    h = z * sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return (round(mid - h, 3) + 0.0, round(mid + h, 3))
for x, n in ((0, 20), (2, 20), (200, 2000)):
    print(x, n, 'simple', wald(x, n), 'wilson', wilson(x, n))`,
      output: "0 20 simple (0.0, 0.0) wilson (0.0, 0.161)\n2 20 simple (-0.031, 0.231) wilson (0.028, 0.301)\n200 2000 simple (0.087, 0.113) wilson (0.088, 0.114)",
      steps: ["With 0 successes in 20 the simple interval has no width, which is clearly wrong.", "The Wilson interval still allows a true rate of up to about 16%.", "With 2 of 20 the simple interval dips below zero.", "With 200 of 2,000 the two nearly agree: large samples make the choice matter little."] },
  practice: [
    { kind: "choice", prompt: "A 95% interval for the lift is 0.2 to 0.4 points. You need at least 1 point to justify the cost. What do you conclude?",
      options: ["There is an effect, but too small to justify the cost", "Ship it, because the result is statistically significant", "There is no effect", "Run until the interval includes 1"],
      answer: [0], why: "The whole range is above zero and below the threshold that matters." },
    { kind: "python", prompt: "Write `diff_ci(x1, n1, x2, n2)`: the 95% interval for `p2 - p1` using the unpooled standard error. Return `(low, high)`.",
      starter: r`def diff_ci(x1, n1, x2, n2):
    d = x2 / n2 - x1 / n1
    return (d, d)`,
      solution: r`def diff_ci(x1, n1, x2, n2):
    p1, p2 = x1 / n1, x2 / n2
    se = (p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2) ** 0.5
    return (p2 - p1 - 1.96 * se, p2 - p1 + 1.96 * se)`,
      tests: r`lo, hi = diff_ci(100, 1000, 130, 1000)
assert abs(lo - 0.002064) < 1e-5 and abs(hi - 0.057936) < 1e-5
lo, hi = diff_ci(10, 100, 12, 100)
assert lo < 0 < hi` },
    { kind: "python", prompt: "`verdict(low, high, smallest)` should return \"ship\" when the whole interval is at least `smallest`, \"drop\" when the whole interval is below it, and \"unsure\" otherwise. It only checks for zero. Fix it.", bug: true,
      starter: r`def verdict(low, high, smallest):
    return 'ship' if low > 0 else 'drop'`,
      solution: r`def verdict(low, high, smallest):
    if low >= smallest:
        return 'ship'
    if high < smallest:
        return 'drop'
    return 'unsure'`,
      tests: r`assert verdict(1.2, 3, 1) == 'ship'
assert verdict(0.2, 0.4, 1) == 'drop'
assert verdict(-0.3, 2.5, 1) == 'unsure'
assert verdict(0.1, 2, 1) == 'unsure'` },
  ],
  held: { kind: "python", prompt: "Write `n_for_margin(p, margin)`: the smallest sample whose 95% normal interval for a proportion near `p` is at most `p ± margin`.",
      starter: r`def n_for_margin(p, margin):
    return int(1 / margin)`,
      solution: r`import math
def n_for_margin(p, margin):
    return math.ceil(1.96 ** 2 * p * (1 - p) / margin ** 2)`,
      tests: r`assert n_for_margin(0.5, 0.03) == 1068
assert n_for_margin(0.1, 0.02) == 865` },
  interview: [
    { q: "A stakeholder asks why you give a range and not the number.",
      weak: "Statistics require it.",
      strong: "The number came from a sample, so another week would give a somewhat different one. The range shows how different, so we do not celebrate or panic over noise. I also give the middle estimate for planning.",
      points: ["sampling variation", "decision relevance"],
      followups: [["The range includes zero. They ask if the feature failed.", "No: we could not tell. I compare the range with the effect that would matter and say whether more data would settle it."], ["Can you narrow it without more users?", "Sometimes: reduce variance with a pre-experiment covariate, or choose a less noisy metric."], ["Would 90% confidence be acceptable?", "It can be for a cheap, reversible decision, if chosen before seeing results."]] },
    { q: "Two groups have overlapping 95% intervals. Are they different?",
      weak: "No, overlap means no difference.",
      strong: "Possibly. The right check is the interval for the difference, whose standard error is smaller than the sum of the two separate half-widths.",
      points: ["interval of the difference", "overlap is not a test"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 2, Confidence Intervals; ML Resource book, Wilson interval", "date": "24 December 2026"},
});
