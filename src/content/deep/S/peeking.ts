import { d, r } from '../../schema';
export default d({
  teach: "A dashboard that shows the p-value every morning invites the most common error in experimentation: stopping when it looks good.\n\n### Why it goes wrong\nThe 5% false positive rate holds for **one** look at a planned sample. With no real difference, the p-value still wanders up and down as data arrives. Give it many chances to dip below 0.05 and it often will. Checking daily for a few weeks can push the false positive rate to several times 5%.\n\nThe effect you record at such a moment is also **exaggerated**, because you stopped at a high point.\n\n### What you can safely watch\nOperational health: errors, crashes, latency, whether the split is right. Harm that would make you stop for safety. None of these is a claim of success.\n\n### If you need to stop early\nChoose the method **before** starting.\n- **Group sequential** designs plan a few looks and use a stricter threshold at each, very strict early and near 0.05 at the end.\n- **Alpha spending** does the same with flexible timing.\n- **Always valid** or sequential tests give intervals that stay correct however often you look, at the cost of some power.\n- A simple rule: split alpha across the planned looks. It is conservative but honest.\n\n### Bayesian dashboards\nA probability that B beats A can be read at any time as a belief, but a rule such as \"stop at 95%\" still produces wrong calls at a rate you should simulate before trusting.\n\n### Common mistakes\nExtending a test that just missed significance, restarting until it passes, and reporting the peak result.",
  example: { kind: "python",
      code: r`import random
def rate(looks, threshold, sims=2000, n=1000, seed=0):
    rng = random.Random(seed)
    hits = 0
    for _ in range(sims):
        total = 0.0
        for i in range(1, n + 1):
            total += rng.gauss(0, 1)
            if i % (n // looks) == 0 and abs(total) / i ** 0.5 > threshold:
                hits += 1
                break
    return hits / sims
print('1 look       ', rate(1, 1.96))
print('10 looks     ', rate(10, 1.96))
print('10, stricter ', rate(10, 2.81))`,
      output: "1 look        0.05\n10 looks      0.189\n10, stricter  0.0215",
      steps: ["Every simulated test has no real effect, so any \"significant\" result is false.", "With one look the rate is close to 5%.", "Stopping at the first of 10 looks that crosses 1.96 multiplies the false positives.", "Dividing 0.05 across the looks, a threshold near 2.81, brings it back below 5%."] },
  practice: [
    { kind: "choice", prompt: "On day 4 of a planned 14, the treatment has a serious rise in payment errors. What do you do?",
      options: ["Stop or roll back: protecting users does not depend on the success test", "Wait until day 14, because stopping early would make the test invalid", "Lower the significance level", "Hide the metric"],
      answer: [0], why: "Safety monitoring is different from claiming success early." },
    { kind: "python", prompt: "Write `stop_at(ps, alpha=0.05)`: `ps` are the p-values at each planned look. Split alpha evenly and return the 1-based look to stop at, or `None`.",
      starter: r`def stop_at(ps, alpha=0.05):
    for i, p in enumerate(ps, 1):
        if p < alpha:
            return i`,
      solution: r`def stop_at(ps, alpha=0.05):
    for i, p in enumerate(ps, 1):
        if p < alpha / len(ps):
            return i`,
      tests: r`assert stop_at([0.04, 0.03, 0.005]) == 3
assert stop_at([0.04, 0.03, 0.02]) is None
assert stop_at([0.001, 0.5]) == 1` },
    { kind: "choice", prompt: "A test planned for 10,000 users had p = 0.08. The team collects 3,000 more, finds p = 0.047 and ships. What is the problem?",
      options: ["They added data because of the result, which raises the false positive rate above 5%", "Nothing is wrong, because a larger sample is always more accurate than a smaller one", "The p-value should be doubled twice", "The sample became too large"],
      answer: [0], why: "Optional continuation is the same error as optional stopping." },
  ],
  held: { kind: "python", prompt: "Write `first_crossing(z_values, threshold)`: the 1-based look where `abs(z)` first exceeds the threshold, or `None`.",
      starter: r`def first_crossing(z_values, threshold):
    return len(z_values)`,
      solution: r`def first_crossing(z_values, threshold):
    for i, z in enumerate(z_values, 1):
        if abs(z) > threshold:
            return i
    return None`,
      tests: r`assert first_crossing([0.5, -2.1, 3.0], 1.96) == 2
assert first_crossing([0.5, 1.0], 1.96) is None` },
  interview: [
    { q: "The test is significant on day 3 of 14. Do we stop?",
      weak: "Yes, it is significant.",
      strong: "Not on the usual test: it was designed for one look. Early results swing and are inflated, and three days miss weekly patterns. I keep running unless we planned a sequential rule or there is harm.",
      points: ["one look design", "inflated early effect", "weekly cycle"],
      followups: [["The manager insists. What do you offer?", "Show how often such early wins reverse, and agree a sequential design for future tests."], ["What if it is hugely significant?", "A planned sequential boundary would allow it; without one I still check for bugs first, since huge effects are often errors."], ["What about novelty?", "Early users react to change itself; the effect can fade over the following weeks."]] },
    { q: "What does a sequential test trade away?",
      weak: "Nothing, it is free.",
      strong: "For the same effect it may need a somewhat larger maximum sample, or gives wider intervals, in exchange for being able to stop early safely.",
      points: ["power or width", "ability to stop"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 3, Multiple Testing and Power", "date": "24 December 2026"},
});
