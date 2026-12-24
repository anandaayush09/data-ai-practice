import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Standard error and the central limit theorem",
  depth: "working",
  level: { da: 2 },
  understand: {
    what: "The standard error is how much a sample statistic would vary between samples. The central limit theorem says averages of many independent values are roughly normal even when the values are not.",
    why: "It is why intervals and tests work on skewed business data.",
    how: "The standard error of a mean is s divided by the square root of n. Four times the data halves the error. The bootstrap estimates it by resampling your data with replacement.",
    when: "Whenever you report an average or a rate from a sample.",
    misleads: "Standard deviation describes individuals; standard error describes the estimate. With very heavy tails or dependent rows, the approximation can be poor.",
    code: r`import random, statistics as st
data = [random.expovariate(1) for _ in range(500)]
means = [st.mean(random.choices(data, k=len(data))) for _ in range(1000)]
print(st.stdev(means), st.stdev(data) / len(data) ** 0.5)`,
  },
  practice: [{ kind: "python", packages: ["scipy"], prompt: "Write `standard_error(values)` using the sample standard deviation.",
    starter: r`import statistics

def standard_error(values):
    return statistics.stdev(values)`,
    solution: r`import statistics

def standard_error(values):
    return statistics.stdev(values) / len(values) ** 0.5`,
    tests: r`from scipy import stats
for data in ([1, 2, 3, 4, 5], [10, 10, 40, 80, 3, 7, 9]):
    assert abs(standard_error(data) - stats.sem(data)) < 1e-9` }],
  interview: [{ q: "Difference between standard deviation and standard error?", weak: "They are the same.",
    strong: "Standard deviation measures how spread out individual observations are and does not shrink with more data. Standard error measures the uncertainty of an estimate such as the mean, and shrinks with the square root of the sample size.",
    points: ["individuals versus estimate", "square root of n", "used for intervals"] }],
  apply: [["E-commerce", "Uncertainty in average basket value from one week."], ["Manufacturing", "Control limits for batch averages."], ["Developer tools", "Deciding whether a benchmark difference is noise."]],
  cards: [["How much more data halves the standard error?", "Four times as much."], ["What does the bootstrap do?", "Resamples with replacement to see how a statistic varies."]],
  more: "Practical Statistics for Data Scientists, chapter 2.",
});
