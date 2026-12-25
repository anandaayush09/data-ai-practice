import { d, r } from '../../schema';
export default d({
  teach: "The metric you choose decides what the team will optimise, including its side effects.\n\n### Three kinds\n- The **primary** metric decides the test. Pick one.\n- **Guardrails** are things that must not get worse: revenue, refunds, latency, crashes, unsubscribes, support contacts. Each has a limit written in advance.\n- **Diagnostics** explain why the primary moved, such as clicks on each step of a funnel.\n\n### A good primary metric\nIt moves because of this change within the length of the test, it is close to what the business values, it is not easy to inflate, and it is not too noisy. Long-term goals such as retention are often too slow, so a nearer **proxy** stands in. State why you believe the proxy leads to the goal, and check it later.\n\n### Define it precisely\n\"Conversion rate\" could be orders per visitor, per session or per checkout start. Fix numerator, denominator, time window and exclusions. Prefer a denominator the change cannot itself alter: if a change brings more people to checkout, \"conversion per checkout\" can fall while orders rise.\n\n### Guardrail limits\n\"No significant harm\" is weak, because a small test cannot see harm. Better: the interval for the change must exclude a loss larger than an agreed amount.\n\n### Ratio metrics\nWhen the unit of the ratio is not the unit you randomised, such as clicks per page view with users randomised, the simple formula for uncertainty is wrong. Average per user, or use a method built for ratios.\n\n### Common mistakes\nTen equal \"primary\" metrics, choosing after seeing results, and rewarding clicks when the goal is satisfied customers.",
  example: { kind: "python",
      code: r`arms = {'control':   {'visitors': 1000, 'checkouts': 200, 'orders': 120},
        'treatment': {'visitors': 1000, 'checkouts': 300, 'orders': 150}}
for name, a in arms.items():
    print(name,
          'per checkout', round(a['orders'] / a['checkouts'], 2),
          'per visitor', round(a['orders'] / a['visitors'], 2))`,
      output: "control per checkout 0.6 per visitor 0.12\ntreatment per checkout 0.5 per visitor 0.15",
      steps: ["The treatment brings far more people to checkout and produces more orders.", "Orders per checkout falls from 0.60 to 0.50.", "Orders per visitor rises from 0.12 to 0.15.", "The change altered who reaches checkout, so the per-visitor metric is the fair one."] },
  practice: [
    { kind: "choice", prompt: "Which is the best guardrail for an experiment that sends more push notifications?",
      options: ["Share of users who turn notifications off", "Number of push notifications that were sent", "Time the job takes to run", "Total app downloads"],
      answer: [0], why: "It measures the harm the change is likely to cause." },
    { kind: "python", prompt: "Write `guardrail(low, high, worst)` for a metric where higher is better: `(low, high)` is the interval of the change and `worst` is the largest loss allowed, as a negative number. Return \"pass\" if the whole interval is above `worst`, \"fail\" if wholly below, else \"unsure\".",
      starter: r`def guardrail(low, high, worst):
    return 'pass' if low > 0 else 'fail'`,
      solution: r`def guardrail(low, high, worst):
    if low > worst:
        return 'pass'
    if high < worst:
        return 'fail'
    return 'unsure'`,
      tests: r`assert guardrail(-0.5, 1, -1) == 'pass'
assert guardrail(-3, -2, -1) == 'fail'
assert guardrail(-2, 0.5, -1) == 'unsure'` },
    { kind: "python", prompt: "`ctr(rows)` gets `(user, clicks, views)` rows and should give the average of each user click rate, because users were randomised. It pools all views, so one heavy user dominates. Fix it; skip users with no views.", bug: true,
      starter: r`def ctr(rows):
    return sum(c for _, c, v in rows) / sum(v for _, c, v in rows)`,
      solution: r`def ctr(rows):
    users = {}
    for u, c, v in rows:
        total = users.setdefault(u, [0, 0])
        total[0] += c
        total[1] += v
    rates = [c / v for c, v in users.values() if v]
    return sum(rates) / len(rates)`,
      tests: r`assert abs(ctr([(1, 1, 2), (2, 0, 98)]) - 0.25) < 1e-12
assert abs(ctr([(1, 1, 1), (1, 0, 1), (2, 1, 1), (3, 0, 0)]) - 0.75) < 1e-12` },
  ],
  held: { kind: "choice", prompt: "A recommendation change raises clicks 8% while purchases are flat and returns rise. What should you say?",
      options: ["Clicks were a poor proxy here; judge on purchases net of returns", "Ship it, since clicks rose significantly and purchases did not fall", "Ship it and track returns separately, as they are a logistics matter", "Keep the test running until purchases also show a significant rise"],
      answer: [0], why: "The proxy moved without the goal, and a guardrail moved the wrong way." },
  interview: [
    { q: "How do you choose the primary metric for a new search ranking?",
      weak: "Click through rate.",
      strong: "Start from the goal, users finding what they want. A purchase or a successful click with no quick return, per searching user, is closer than raw clicks. Guardrails: latency, revenue per user and zero-result rate. I check the choice against past launches where we know the long-term outcome.",
      points: ["goal to proxy", "per randomised unit", "guardrails"],
      followups: [["Purchases are too rare to detect a change.", "Use a sensitive earlier step that historically moves with purchases, and keep purchases as a guardrail."], ["How can clicks be gamed?", "Misleading titles raise clicks and then quick returns; counting only clicks with a stay addresses part of it."], ["Would you use a combined score?", "Only with weights agreed in advance, and I report the parts."]] },
    { q: "What is the difference between a guardrail and a secondary metric?",
      weak: "There is none.",
      strong: "A guardrail can block the launch and has a limit set beforehand. A secondary or diagnostic metric helps explain the result and does not decide.",
      points: ["can block", "limit agreed first"] },
  ],
  checked: {"source": "Designing Machine Learning Systems, chapter 2, business and ML objectives", "date": "24 December 2026"},
});
