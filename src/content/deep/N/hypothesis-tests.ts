import { d, r } from '../../schema';
export default d({
  teach: "A test asks one narrow question: if there were no real difference, how surprising would data like this be?\n\n### The pieces\nThe **null hypothesis** states no effect. The **alternative** is what you would conclude instead. The **test statistic** measures how far the data is from the null. The **p-value** is the probability, assuming the null and the test's assumptions, of a statistic at least as extreme as the one observed.\n\nA small p-value means chance is a poor explanation. It is not the probability that the null is true, not the size of the effect, and not the chance the result will repeat.\n\n### Errors\nA **type I error** is declaring an effect that is not there; the significance level, often 0.05, caps how often that happens when the null is true. A **type II error** is missing a real effect. **Power** is the chance of catching an effect of a given size.\n\n### Choosing a test\nTwo proportions: z-test or chi-square. Two means: Welch's t-test, which does not assume equal variances. Paired measurements on the same units: a paired test. Skewed data or an odd statistic: a permutation test, which shuffles the group labels many times and sees how often chance matches the observed gap.\n\n### Decide before looking\nFix the metric, the test, one-sided or two-sided, and the sample size first. Choosing them afterwards inflates false positives.\n\n### Practical size\nReport the effect with its interval beside the p-value. With millions of users a meaningless 0.01 point change can be significant. With a hundred users a large real effect can be missed.\n\n### Common mistakes\nReading \"not significant\" as \"no effect\", testing many things and reporting the one that passed, and testing rows that are not independent.",
  example: { kind: "python",
      code: r`import random
a = [12, 15, 11, 14, 13, 16, 12, 15]
b = [15, 18, 14, 17, 16, 15, 19, 16]
observed = sum(b) / len(b) - sum(a) / len(a)
pooled = a + b
random.seed(0)
extreme = 0
times = 20_000
for _ in range(times):
    random.shuffle(pooled)
    diff = sum(pooled[8:]) / 8 - sum(pooled[:8]) / 8
    extreme += abs(diff) >= abs(observed)
print('observed gap', observed)
print('p-value', round(extreme / times, 4))`,
      output: "observed gap 2.75\np-value 0.0116",
      steps: ["The observed gap between the group means is 2.75.", "If group labels did not matter, any shuffle of the 16 values would be equally likely.", "The loop counts how often a shuffle gives a gap at least that large in either direction.", "That share is the p-value: here chance produces such a gap well under 1 time in 100."] },
  practice: [
    { kind: "choice", prompt: "p = 0.20 in a test with 40 users per group. The best reading is:",
      options: ["The data cannot tell; the study may be too small to detect a useful effect", "The change has no effect", "There is a 20% chance the change works", "The null hypothesis is 80% likely to be true, so the change should be dropped"],
      answer: [0], why: "A large p-value is absence of evidence, and small samples have low power." },
    { kind: "python", prompt: "Write `welch_t(a, b)`: the Welch t statistic `(mean_b - mean_a) / sqrt(var_a/n_a + var_b/n_b)` with sample variances.",
      starter: r`import statistics as st
def welch_t(a, b):
    return st.mean(b) - st.mean(a)`,
      solution: r`import statistics as st
def welch_t(a, b):
    se = (st.variance(a) / len(a) + st.variance(b) / len(b)) ** 0.5
    return (st.mean(b) - st.mean(a)) / se`,
      tests: r`assert abs(welch_t([1, 2, 3], [4, 5, 6]) - 3.6742346141747673) < 1e-9
assert welch_t([1, 2, 3], [1, 2, 3]) == 0` },
    { kind: "choice", prompt: "The same 200 users were timed on the old screen and then the new one. A colleague runs an unpaired t-test and finds nothing. What is wrong?",
      options: ["The measurements are paired, so test the per-user differences", "They should remove the slowest users", "A chi-square test is needed", "Nothing, because an unpaired test is always the safer choice"],
      answer: [0], why: "Pairing removes the large differences between people, which otherwise hide the effect. The order should also be randomised." },
  ],
  held: { kind: "python", prompt: "Write `permutation_p(a, b, times, rng)`: the share of shuffles whose absolute difference of means is at least the observed one. Use `rng.shuffle`.",
      starter: r`def permutation_p(a, b, times, rng):
    return 0.05`,
      solution: r`def permutation_p(a, b, times, rng):
    mean = lambda v: sum(v) / len(v)
    observed = abs(mean(b) - mean(a))
    pooled = list(a) + list(b)
    hits = 0
    for _ in range(times):
        rng.shuffle(pooled)
        hits += abs(mean(pooled[len(a):]) - mean(pooled[:len(a)])) >= observed - 1e-12
    return hits / times`,
      tests: r`import random
assert permutation_p([1, 1, 1], [1, 1, 1], 200, random.Random(0)) == 1
p = permutation_p([1, 2, 3, 4, 5], [11, 12, 13, 14, 15], 4000, random.Random(0))
assert p < 0.03` },
  interview: [
    { q: "What is a type I and a type II error in a product test?",
      weak: "Type I is small, type II is large.",
      strong: "Type I: we conclude the change helps when it does nothing, and ship noise. Type II: we conclude nothing when it really helps, and drop a good idea. The significance level limits the first; sample size and power limit the second.",
      points: ["false positive", "false negative", "what controls each"],
      followups: [["Which is worse?", "It depends on cost and reversibility: a risky pricing change needs strict control of false positives; a cheap copy change can accept more."], ["Can you reduce both at once?", "With more data or less noisy measurement."], ["What if the test is one-sided?", "It gains power in one direction but cannot declare harm, so I prefer two-sided unless decided in advance for good reason."]] },
    { q: "p = 0.049 and p = 0.051: ship one and not the other?",
      weak: "Yes, 0.05 is the rule.",
      strong: "They are practically the same evidence. I decide from the effect estimate, its interval, the cost of being wrong and the pre-set rule, and if the decision is close and important I gather more data with a new pre-registered test.",
      points: ["threshold is a convention", "effect and cost"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 3, Hypothesis Tests and Statistical Significance", "date": "24 December 2026"},
});
