import { d, r } from '../../schema';
export default d({
  teach: "Probability questions in interviews are mostly about writing down exactly which event you mean.\n\n### The rules you need\nA probability lies from 0 to 1. **Not A** is `1 - P(A)`. **A or B** is `P(A) + P(B) - P(A and B)`; subtracting stops the overlap being counted twice. **A and B** is `P(A) * P(B given A)`.\n\n### Independence\nA and B are independent when knowing one does not change the chance of the other, so `P(A and B) = P(A) * P(B)`. This is an assumption to defend. Two servers in one rack, or two steps that read the same bad file, fail together. Mutually exclusive events are the opposite of independent: if one happens the other cannot.\n\n### At least one\n\"At least one\" is usually easiest through the complement: 1 minus the chance of none. With ten independent steps at 95% each, the chance all succeed is 0.95 to the power 10, about 60%.\n\n### Conditional probability\n`P(A given B) = P(A and B) / P(B)`: look only at the cases where B happened, and ask how many also have A. It is not the same as `P(B given A)`. Most rain may come with clouds while most cloudy days stay dry.\n\n### Expected value\nMultiply each outcome by its probability and add. It guides repeated decisions: send a coupon if the expected profit exceeds the cost. For a single high-stakes choice, also look at the worst case.\n\n### A method that rarely fails\nTurn probabilities into counts out of 1,000 or 10,000 people and fill in a two-by-two table. Errors become visible.\n\n### Common mistakes\nAdding probabilities that overlap, assuming independence without saying so, swapping the direction of a condition, and expecting a run of failures to make success \"due\".",
  example: { kind: "python",
      code: r`import random
p_fail = 0.05
steps = 10
exact = 1 - (1 - p_fail) ** steps
random.seed(1)
runs = 100_000
failed = sum(any(random.random() < p_fail for _ in range(steps)) for _ in range(runs))
print('exact    ', round(exact, 3))
print('simulated', round(failed / runs, 3))`,
      output: "exact     0.401\nsimulated 0.401",
      steps: ["Each of 10 steps fails independently 5% of the time.", "The exact answer uses the complement: one minus the chance that all ten succeed.", "The simulation repeats the pipeline 100,000 times and counts runs with any failure.", "The two agree closely, which is a good way to check a probability you are unsure of."] },
  practice: [
    { kind: "choice", prompt: "Two checks each catch a bad record 80% of the time, independently. What is the chance at least one catches it?",
      options: ["160%", "80%", "96%", "64%"],
      answer: [2], why: "1 minus the chance both miss: 1 - 0.2 * 0.2 = 0.96." },
    { kind: "python", prompt: "Write `either(pa, pb, both)`, the chance of A or B. Return `None` if `both` is impossible: larger than `pa` or `pb`.",
      starter: r`def either(pa, pb, both):
    return pa + pb`,
      solution: r`def either(pa, pb, both):
    if both > min(pa, pb):
        return None
    return pa + pb - both`,
      tests: r`assert abs(either(0.5, 0.4, 0.2) - 0.7) < 1e-12
assert either(0.1, 0.5, 0.3) is None
assert either(0.3, 0.3, 0.3) == 0.3` },
    { kind: "python", prompt: "`given(table, a, b)` should return the share of rows with `b` that also have `a`. It divides by all rows. Fix it; return `None` when no row has `b`.", bug: true,
      starter: r`def given(table, a, b):
    both = sum(1 for row in table if row[a] and row[b])
    return both / len(table)`,
      solution: r`def given(table, a, b):
    with_b = [row for row in table if row[b]]
    return sum(1 for row in with_b if row[a]) / len(with_b) if with_b else None`,
      tests: r`t = [{'night': 1, 'fraud': 1}, {'night': 1, 'fraud': 0}, {'night': 1, 'fraud': 0}, {'night': 0, 'fraud': 0}]
assert given(t, 'night', 'fraud') == 1
assert abs(given(t, 'fraud', 'night') - 1/3) < 1e-12
assert given([{'night': 0, 'fraud': 0}], 'night', 'fraud') is None` },
  ],
  held: { kind: "python", prompt: "Write `expected_profit(p_buy, margin, cost)` per coupon sent, and return `(value, send)` where `send` is true only when the value is above zero. The margin is earned only on a purchase; the cost is paid every time.",
      starter: r`def expected_profit(p_buy, margin, cost):
    return (p_buy * (margin - cost), True)`,
      solution: r`def expected_profit(p_buy, margin, cost):
    value = p_buy * margin - cost
    return (value, value > 0)`,
      tests: r`v, send = expected_profit(0.1, 200, 5)
assert abs(v - 15) < 1e-12 and send
v, send = expected_profit(0.01, 200, 5)
assert abs(v + 3) < 1e-12 and not send` },
  interview: [
    { q: "A pipeline has three independent steps with 99%, 95% and 90% success. What is the chance a run succeeds, and where would you improve first?",
      weak: "About 95%, the average.",
      strong: "Multiply: about 84.6%. The 90% step loses the most, so I would start there, then ask whether a retry is safe and whether the failures are really independent.",
      points: ["multiply", "weakest step", "question independence"],
      followups: [["With one retry on the 90% step?", "Its success becomes 1 - 0.1 * 0.1 = 99%, so the run is about 93%, assuming the retry is independent of the first try."], ["When would a retry not help?", "When the failure is deterministic, such as bad input: it fails the same way again."], ["What else does a retry cost?", "Time, money, and risk of doing an action twice unless it is idempotent."]] },
    { q: "What is the difference between independent and mutually exclusive?",
      weak: "They mean the same.",
      strong: "Independent events do not inform each other and can happen together. Mutually exclusive events cannot happen together, so knowing one happened tells you the other did not: they are strongly dependent.",
      points: ["can co-occur or not", "information"] },
  ],
  checked: {"source": "ML Resource book, Part I, Probability", "date": "24 December 2026"},
});
