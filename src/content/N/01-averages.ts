import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Mean, median and percentiles",
  depth: "working",
  understand: {
    what: "The mean is the sum divided by the count. The median is the middle value. A percentile such as p95 is the value that 95% of observations fall at or below.",
    why: "Almost every report summarises with one number, and the choice changes the story.",
    how: "Sort for the median and percentiles. For rates across groups, add the numerators and denominators first, then divide.",
    when: "Median and percentiles for skewed data such as income, order value and latency. Mean when totals matter.",
    misleads: "One huge value drags the mean. An average of group rates gives a tiny group the same weight as a large one.",
    code: r`import statistics as st
orders = [200, 220, 250, 260, 9000]
print(st.mean(orders), st.median(orders))  # 1986 250`,
  },
  practice: [
    { kind: "python", prompt: "Write `overall_rate(groups)` where each group is `(successes, total)`. Return the overall success rate, or `None` if the total is 0.",
      starter: r`def overall_rate(groups):
    rates = [s / t for s, t in groups]
    return sum(rates) / len(rates)`,
      solution: r`def overall_rate(groups):
    s = sum(g[0] for g in groups)
    t = sum(g[1] for g in groups)
    return s / t if t else None`,
      tests: r`assert overall_rate([(1, 2), (90, 100)]) == 91 / 102
assert overall_rate([]) is None
assert overall_rate([(0, 0)]) is None`, bug: true },
    { kind: "choice", prompt: "Delivery times are mostly 2 to 3 days with a few of 30 days. Which summary best tells a customer what to expect, including the bad case?", options: ["Mean of all delivery times", "Median together with p95", "Maximum only", "Mode only"], answer: [1], why: "The median is the typical order and p95 shows how bad the tail is." },
  ],
  interview: [{ q: "When would you report the median instead of the mean?", weak: "When the mean looks wrong.",
    strong: "When the distribution is skewed or has outliers, because the median describes a typical case and is barely moved by extremes. If the business cares about totals, such as revenue per user for forecasting, I report the mean and show the median beside it.",
    points: ["skew and outliers", "typical case", "mean for totals", "can show both"] }],
  apply: [["E-commerce", "Typical order value next to average order value."], ["Developer tools", "p50 and p99 response time for an API."], ["HR and recruiting", "Median time to hire, so one stalled role does not dominate."]],
  cards: [["Which is robust to outliers, mean or median?", "The median."], ["How do you combine conversion rates from several groups?", "Total conversions divided by total visitors."]],
  more: "Practical Statistics for Data Scientists, chapter 1.",
});
