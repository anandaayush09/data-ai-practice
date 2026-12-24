import { d, r } from '../../schema';
export default d({
  teach: "Run the same survey twice and you get two different averages. The standard error says how much an estimate would typically move from one sample to the next.\n\n### Two different spreads\nThe **standard deviation** describes how individual values differ. It does not shrink as you collect more. The **standard error** describes how uncertain the estimate is. For a mean it is the standard deviation divided by the square root of n, so four times the data halves it. For a proportion it is the square root of `p * (1 - p) / n`.\n\n### The central limit theorem\nFor many independent observations from a distribution with finite variance, the average is approximately normally distributed, whatever the shape of the individual values. This is why intervals and tests on averages work even for skewed data such as order values.\n\nIt has limits. The more skewed the data, the larger n must be. It does not make the data itself normal. It does not remove bias. With extremely heavy tails, one value can dominate the average for a very long time.\n\n### Dependence\nThe formula assumes independent observations. A hundred sessions from ten users carry far less information than a hundred users. Treating them as independent gives a standard error that is too small and false confidence. Aggregate to the unit that was sampled or randomised.\n\n### The bootstrap\nWhen there is no handy formula, such as for a median or a ratio, resample your data with replacement many times, compute the statistic each time, and take the spread of those results. It imitates repeated sampling. It cannot invent information: a biased or tiny sample stays biased and tiny.\n\n### Common mistakes\nReporting standard error where readers expect standard deviation, computing it over rows instead of independent units, and assuming n of 30 is always enough.",
  example: { kind: "python",
      code: r`import random, statistics as st
random.seed(3)
population = [random.expovariate(1 / 100) for _ in range(100_000)]
for n in (25, 100, 400):
    means = [st.mean(random.sample(population, n)) for _ in range(2000)]
    predicted = st.pstdev(population) / n ** 0.5
    print(n, 'observed', round(st.stdev(means), 1), 'predicted', round(predicted, 1))`,
      output: "25 observed 19.6 predicted 19.8\n100 observed 9.8 predicted 9.9\n400 observed 5.1 predicted 5.0",
      steps: ["The population is strongly skewed, with a mean near 100.", "For each sample size, 2,000 samples are drawn and their means recorded.", "The spread of those means is the standard error, seen directly.", "It matches the formula, and halves each time the sample size is multiplied by four."] },
  practice: [
    { kind: "choice", prompt: "A standard error is 4 with 100 observations. About how many observations give a standard error of 1?",
      options: ["400", "800", "1,600", "10,000"],
      answer: [2], why: "Dividing the error by 4 needs 16 times the data." },
    { kind: "python", prompt: "Write `proportion_se(successes, n)`. Return `None` when `n` is 0.",
      starter: r`def proportion_se(successes, n):
    return successes / n`,
      solution: r`def proportion_se(successes, n):
    if not n:
        return None
    p = successes / n
    return (p * (1 - p) / n) ** 0.5`,
      tests: r`assert abs(proportion_se(50, 100) - 0.05) < 1e-12
assert proportion_se(0, 10) == 0
assert proportion_se(0, 0) is None` },
    { kind: "python", prompt: "`user_se(rows)` gets `(user_id, minutes)` per session and should return the standard error of the mean minutes per user. It treats every session as independent. Average per user first.", bug: true,
      starter: r`import statistics as st
def user_se(rows):
    values = [m for _, m in rows]
    return st.stdev(values) / len(values) ** 0.5`,
      solution: r`import statistics as st
def user_se(rows):
    by_user = {}
    for u, m in rows:
        by_user.setdefault(u, []).append(m)
    values = [st.mean(v) for v in by_user.values()]
    return st.stdev(values) / len(values) ** 0.5`,
      tests: r`rows = [(1, 10)] * 50 + [(2, 20)] * 50
assert abs(user_se(rows) - 5) < 1e-9
assert abs(user_se([(1, 2), (2, 4), (3, 6)]) - 2 / 3 ** 0.5) < 1e-9` },
  ],
  held: { kind: "python", prompt: "Write `bootstrap_medians(values, times, rng)`: a list of the medians of `times` resamples drawn with replacement, each the size of the data. Use `rng.choices`.",
      starter: r`import statistics as st
def bootstrap_medians(values, times, rng):
    return [st.median(values)] * times`,
      solution: r`import statistics as st
def bootstrap_medians(values, times, rng):
    return [st.median(rng.choices(values, k=len(values))) for _ in range(times)]`,
      tests: r`import random
out = bootstrap_medians([1, 2, 3, 4, 100], 500, random.Random(0))
assert len(out) == 500
assert len(set(out)) > 2
assert set(out) <= {1, 2, 3, 4, 100}` },
  interview: [
    { q: "State the central limit theorem and why an analyst cares.",
      weak: "Large samples are normally distributed.",
      strong: "The average of many independent observations is approximately normal even when the observations are not. That is why I can put an interval around average revenue or test a difference in means on skewed data, given enough independent units.",
      points: ["about averages not raw data", "independence", "enables intervals"],
      followups: [["Is n = 30 enough?", "Not always. For highly skewed data such as revenue per user it can need thousands; a bootstrap shows whether the sampling distribution looks symmetric."], ["What if observations are correlated?", "Aggregate to the independent unit or use cluster-robust errors."], ["Does it apply to a maximum?", "No. Extremes follow different behaviour."]] },
    { q: "How would you put an uncertainty range on a median?",
      weak: "Use the standard error of the mean.",
      strong: "Bootstrap it: resample with replacement, compute the median each time, and take the 2.5th and 97.5th percentiles of those medians.",
      points: ["resample", "percentile interval"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 2, Sampling Distribution of a Statistic and The Bootstrap", "date": "24 December 2026"},
});
