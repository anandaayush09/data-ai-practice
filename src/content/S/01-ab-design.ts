import { c, r } from '../schema';
export default c({
  title: "A/B test design",
  depth: "working",
  understand: {
    what: "Randomly showing two versions to comparable groups and measuring the difference in an outcome.",
    why: "Randomisation makes the groups alike in everything else, so a difference can be attributed to the change.",
    how: "Write the hypothesis, unit of randomisation, eligible population, primary metric, guardrails, sample size, duration and decision rule before starting. Assign by hashing the user id with the experiment name.",
    when: "When you can change what some users see and measure an outcome soon enough.",
    alternatives: "Difference-in-differences or matching when you cannot randomise.",
    misleads: "Randomising by user but analysing by page view overstates certainty. Running only on weekdays misses weekend behaviour. Users of one group can affect the other, as in marketplaces.",
    code: r`variant = int(hashlib.sha256(f"{experiment}:{user_id}".encode()).hexdigest(), 16) % 2`,
  },
  practice: [
    { kind: "python", prompt: "Write `assign(user_id, experiment)` returning `'control'` or `'treatment'`: the same answer every time for the same pair, roughly half each, and independent between experiments.",
      starter: r`import random
def assign(user_id, experiment):
    return random.choice(['control', 'treatment'])`,
      solution: r`import hashlib
def assign(user_id, experiment):
    h = int(hashlib.sha256(f"{experiment}:{user_id}".encode()).hexdigest(), 16)
    return 'treatment' if h % 2 else 'control'`,
      tests: r`a = [assign(i, "x") for i in range(2000)]
assert a == [assign(i, "x") for i in range(2000)]
assert 900 < a.count("treatment") < 1100
b = [assign(i, "y") for i in range(2000)]
assert 850 < sum(p == q for p, q in zip(a, b)) < 1150` },
  ],
  interview: [{ q: "Design an A/B test for a new checkout button.", weak: "Show it to half the users and see which gets more clicks.",
    strong: "Hypothesis and primary metric first: completed orders per user who reaches checkout, not clicks. Randomise by user, size the test for the smallest lift worth having, run whole weeks, set guardrails such as refunds and latency, check the split ratio, and decide with the pre-agreed rule.",
    points: ["outcome metric", "unit and size fixed in advance", "guardrails", "decision rule"] }],
  apply: [["E-commerce", "A new ranking of search results."], ["Education", "A reminder before a lesson."], ["Customer support", "A suggested-reply feature for agents."]],
  cards: [["What should be fixed before a test starts?", "Hypothesis, unit, metric, sample size, duration and decision rule."], ["Why hash the id with the experiment name?", "Stable assignment that differs between experiments."]],
  more: "Practical Statistics: statistical experiments.",
});
