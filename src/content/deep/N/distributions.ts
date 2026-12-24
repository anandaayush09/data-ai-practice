import { d, r } from '../../schema';
export default d({
  teach: "A distribution says which values a quantity takes and how often. Naming a plausible one lets you say how surprising an observation is, but only if the assumptions behind it hold.\n\n### Counts of successes\nThe **binomial** counts successes in a fixed number of independent trials with the same probability each time: buyers among 100 visitors. Its mean is n times p.\n\nThe **Poisson** counts events in a fixed window when they arrive independently at a steady average rate: tickets per hour. Its mean equals its variance. Real counts often vary more than that, because of bursts and daily patterns, and then a Poisson alert fires too often.\n\n### Waiting and size\nThe **exponential** describes the gap between independent events arriving at a steady rate. The **uniform** gives every value in a range equal weight.\n\nThe **normal** is the symmetric bell. It appears when many small independent effects add up, and it describes averages of large samples well. About 68% of values fall within one standard deviation of the mean and 95% within about two.\n\n### Long tails\nIncomes, order values, file sizes and latencies are usually right-skewed, with rare very large values. A **log-normal** is often a reasonable first description: the logarithm looks normal. Assuming a normal curve here makes large values look almost impossible although they happen every week.\n\n### Checking the fit\nPlot a histogram, and on small samples a QQ plot, which compares your sorted values with the values the model expects. Points bending away at the ends mean the tails differ.\n\n### Common mistakes\nAssuming independence for events that cluster, using normal-based limits on skewed data, and treating the model as fact. A distribution is a working assumption; say what would break it.",
  example: { kind: "python",
      code: r`import math
def poisson(k, rate):
    return math.exp(-rate) * rate ** k / math.factorial(k)
rate = 4
for limit in (7, 9):
    p = 1 - sum(poisson(k, rate) for k in range(limit))
    print(f'P({limit} or more tickets) = {p:.3f}')
    print(f'  alerts per 24 h: {24 * p:.1f}')`,
      output: "P(7 or more tickets) = 0.111\n  alerts per 24 h: 2.7\nP(9 or more tickets) = 0.021\n  alerts per 24 h: 0.5",
      steps: ["Tickets average 4 an hour and are assumed to arrive independently.", "The chance of 7 or more is found as 1 minus the chance of 0 to 6.", "At that limit an alert would fire a few times a day on normal traffic.", "A limit of 9 fires far less often. Choosing the limit is choosing how many false alarms you accept."] },
  practice: [
    { kind: "choice", prompt: "Which is the natural first model for the number of defective items in a batch of 50, if each is defective independently with the same chance?",
      options: ["Normal", "Binomial", "Exponential", "Uniform"],
      answer: [1], why: "A fixed number of independent trials, each with the same probability." },
    { kind: "python", prompt: "Write `binomial(k, n, p)`: the probability of exactly `k` successes in `n` trials.",
      starter: r`def binomial(k, n, p):
    return p ** k`,
      solution: r`import math
def binomial(k, n, p):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)`,
      tests: r`assert abs(binomial(2, 4, 0.5) - 0.375) < 1e-12
assert abs(binomial(0, 3, 0.1) - 0.729) < 1e-12
assert abs(sum(binomial(k, 10, 0.3) for k in range(11)) - 1) < 1e-12` },
    { kind: "python", prompt: "`overdispersed(counts)` should flag counts that vary too much for a Poisson model: sample variance more than 1.5 times the mean. It compares the standard deviation instead. Fix it.", bug: true,
      starter: r`import statistics as st
def overdispersed(counts):
    return st.stdev(counts) > 1.5 * st.mean(counts)`,
      solution: r`import statistics as st
def overdispersed(counts):
    return st.variance(counts) > 1.5 * st.mean(counts)`,
      tests: r`assert overdispersed([0, 0, 20, 0, 0, 16]) is True
assert overdispersed([2, 4, 3, 5, 4, 6]) is False
assert overdispersed([1, 9, 2, 8, 1, 9]) is True` },
  ],
  held: { kind: "choice", prompt: "Order values have mean 500 and standard deviation 900, and cannot be negative. What follows?",
      options: ["The data is strongly skewed, so a normal model is a poor fit", "About 68% of orders fall within one standard deviation, from -400 to 1400", "The standard deviation cannot exceed the mean, so it was calculated wrongly", "With enough orders the values become normal, so the median will equal 500"],
      answer: [0], why: "A normal curve with these numbers would put many orders below zero." },
  interview: [
    { q: "How would you set an alert threshold on hourly error counts?",
      weak: "Alert when errors are above the average.",
      strong: "I look at the history by hour and weekday first. If counts vary about as much as their mean I can use a Poisson tail to pick a limit that gives an acceptable number of false alarms; if they are burstier I use empirical percentiles for that hour.",
      points: ["seasonality", "false alarm rate", "check the model"],
      followups: [["What breaks the Poisson assumption here?", "Errors come in clusters from one cause, and the rate changes through the day."], ["How would you know the threshold works?", "Replay past weeks: count alerts that fired and incidents it missed."], ["What if traffic doubles?", "Alert on error rate per request, not raw count."]] },
    { q: "What does it mean that the Poisson mean equals its variance?",
      weak: "The data is symmetric.",
      strong: "It gives a quick check: if observed variance is far above the mean, events are not independent at a constant rate, and intervals based on Poisson will be too narrow.",
      points: ["a diagnostic", "intervals too narrow"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 2, distributions", "date": "24 December 2026"},
});
