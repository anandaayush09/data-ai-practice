import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Common distributions",
  depth: "working",
  level: { da: 2 },
  understand: {
    what: "A distribution says how likely each value is. Binomial counts successes in n trials; Poisson counts events in a period; exponential models waiting time; the normal is the symmetric bell; money and latency are usually long-tailed.",
    why: "Choosing the wrong shape gives wrong probabilities and wrong alert thresholds.",
    how: "Binomial: P(k) = C(n,k) p^k (1-p)^(n-k), with independent trials and fixed p. Poisson has mean equal to variance. Log transforms often make long tails easier to work with.",
    when: "Conversion counts are binomial, tickets per hour roughly Poisson, measurement errors often normal.",
    misleads: "Assuming normality for long-tailed data makes extreme values look almost impossible when they happen weekly.",
    code: r`from math import comb
def pmf(k, n, p):
    return comb(n, k) * p**k * (1 - p)**(n - k)
print(pmf(3, 10, 0.2))  # 0.2013`,
  },
  practice: [
    { kind: "python", prompt: "Write `at_least(k, n, p)`: the probability of `k` or more successes in `n` independent trials.",
      starter: r`from math import comb

def at_least(k, n, p):
    return comb(n, k) * p**k * (1 - p)**(n - k)`,
      solution: r`from math import comb

def at_least(k, n, p):
    return sum(comb(n, i) * p**i * (1 - p)**(n - i) for i in range(k, n + 1))`,
      tests: r`assert abs(at_least(3, 10, 0.2) - 0.3222004736) < 1e-9
assert abs(at_least(0, 5, 0.3) - 1) < 1e-12
assert abs(at_least(5, 5, 0.5) - 0.03125) < 1e-12`, bug: true },
    { kind: "choice", prompt: "You want to alert when support tickets in an hour are unusually high. Tickets average 4 per hour and arrive independently. Which model is the natural starting point?", options: ["Normal", "Poisson", "Uniform", "Binomial with n = 4"], answer: [1], why: "Counts of independent events in a fixed period with a steady rate." },
  ],
  interview: [{ q: "Where have you seen data that is not normally distributed, and what did you do?", weak: "Most data is normal.",
    strong: "Order values and latencies are right-skewed with a long tail. I report medians and percentiles, consider a log transform for modelling, and use methods that do not assume normality, such as bootstrapping, when I need intervals.",
    points: ["a real example of skew", "percentiles", "transform or robust method"] }],
  apply: [["Cybersecurity", "Failed logins per minute against a Poisson baseline."], ["Customer support", "Time between tickets."], ["Banking", "Long-tailed transaction amounts."]],
  cards: [["Which distribution counts successes in n trials?", "Binomial."], ["What is special about the Poisson mean and variance?", "They are equal."]],
  more: "Practical Statistics for Data Scientists, chapter 2.",
});
