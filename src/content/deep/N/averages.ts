import { d, r } from '../../schema';
export default d({
  teach: "One number that stands for many is always a choice, and the choice can change the decision.\n\n### Three centres\nThe **mean** adds everything and divides by the count, so every value pulls on it in proportion to its size. The **median** is the middle value after sorting; half are below it and half above. The **mode** is the most common value, useful for categories.\n\nFor symmetric data the three sit close together. For skewed data such as order value, income or response time, the long tail drags the mean away from the median. A mean far above the median is itself a finding: a few large values dominate.\n\n### Percentiles\nThe p-th percentile is the value that about p% of observations fall at or below. p50 is the median. p95 and p99 describe the bad experience that a mean hides. Tools differ in how they interpolate between two values, so on small samples two programs can report slightly different percentiles without either being wrong.\n\n### Which one to report\nAsk what the number is for. To forecast a total, use the mean, because mean times count is the total. To describe a typical customer, use the median. To set a promise such as a delivery time, use a high percentile. Showing two is often the honest choice.\n\n### Averaging rates\nDo not average percentages from groups of different size. Add all the successes and all the trials, then divide. A store with 2 visitors and 1 sale should not count as much as a store with 10,000 visitors.\n\n### Robust middle ground\nA **trimmed mean** drops a fixed share from each end before averaging. State the share, and decide it before seeing the result.\n\n### Common mistakes\nReporting a mean for skewed data without saying so, treating missing values as zero, and averaging averages.",
  example: { kind: "python",
      code: r`import statistics as st
orders = [180, 200, 210, 220, 240, 250, 260, 280, 300, 9000]
print('mean', st.mean(orders))
print('median', st.median(orders))
cuts = st.quantiles(orders, n=10, method='inclusive')
print('p90', cuts[-1])
trimmed = sorted(orders)[1:-1]
print('trimmed mean', st.mean(trimmed))`,
      output: "mean 1114\nmedian 245.0\np90 1170.0\ntrimmed mean 245",
      steps: ["The one order of 9000 pulls the mean to 1114, higher than nine of the ten orders.", "The median stays at 245, between the fifth and sixth values.", "p90 is interpolated between 300 and 9000, so a single order moves it a lot on a sample this small.", "Dropping one value from each end gives 245, close to the median."] },
  practice: [
    { kind: "choice", prompt: "Response times are [1, 2, 2, 3, 92] seconds. Which pair is correct?",
      options: ["mean 2, median 20", "mean 20, median 2", "mean 20, median 3", "mean 2, median 2"],
      answer: [1], why: "The sum is 100, so the mean is 20. The middle of the five sorted values is 2." },
    { kind: "python", prompt: "Write `percentile(values, p)` using the nearest-rank rule: sort, then take the value at position `ceil(p / 100 * n)`, counting from 1. `p` is above 0 and at most 100.",
      starter: r`def percentile(values, p):
    return max(values)`,
      solution: r`import math
def percentile(values, p):
    s = sorted(values)
    return s[math.ceil(p * len(s) / 100) - 1]`,
      tests: r`v = list(range(1, 21))
assert percentile(v, 50) == 10
assert percentile(v, 95) == 19
assert percentile(v, 100) == 20
assert percentile([5, 1, 3], 1) == 1` },
    { kind: "python", prompt: "`average_order(days)` receives `(revenue, orders)` per day and should return revenue per order across all days. It weights a quiet day as much as a busy one. Fix it; return 0 when there are no orders.", bug: true,
      starter: r`def average_order(days):
    per_day = [r / n for r, n in days if n]
    return sum(per_day) / len(per_day) if per_day else 0`,
      solution: r`def average_order(days):
    revenue = sum(r for r, n in days)
    orders = sum(n for r, n in days)
    return revenue / orders if orders else 0`,
      tests: r`assert average_order([(100, 1), (900, 99)]) == 10
assert average_order([(0, 0)]) == 0
assert average_order([(300, 3), (500, 5)]) == 100` },
  ],
  held: { kind: "python", prompt: "Write `trimmed_mean(values, k)`: the mean after removing the `k` smallest and `k` largest values. Return `None` if nothing is left.",
      starter: r`def trimmed_mean(values, k):
    return sum(values) / len(values)`,
      solution: r`def trimmed_mean(values, k):
    kept = sorted(values)[k:len(values) - k]
    return sum(kept) / len(kept) if kept else None`,
      tests: r`assert trimmed_mean([100, 1, 2, 3, 0], 1) == 2
assert trimmed_mean([4, 8], 0) == 6
assert trimmed_mean([4, 8], 1) is None` },
  interview: [
    { q: "Mean order value rose 12% but median did not move. What happened?",
      weak: "Customers are spending more.",
      strong: "The change is in the tail: a few very large orders, or a new bulk buyer, raised the total without changing the typical order. I would look at the distribution before and after, split by customer type, and report both numbers.",
      points: ["tail not middle", "check the distribution"],
      followups: [["How would you confirm it is a few accounts?", "Recompute the mean without the largest 1% and list who is in that 1%."], ["Which would you give finance?", "The mean and total, because forecasts are built from totals, with a note on concentration."], ["Would you remove those orders?", "Only if they are errors. Real large orders are part of revenue."]] },
    { q: "Can you average the p95 latency of ten servers to get the service p95?",
      weak: "Yes, take the mean of the ten.",
      strong: "No. Percentiles do not combine by averaging. I need the raw observations, or mergeable histograms, and compute the percentile over all requests, since busy and slow servers contribute unequally.",
      points: ["percentiles do not average", "recompute from raw data"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 1, Estimates of Location", "date": "24 December 2026"},
});
