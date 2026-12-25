import { d, r } from '../../schema';
export default d({
  teach: "Offline tests say how a system does on cases you thought of. Production shows the rest.\n\n### Four groups of signals\n- **System**: requests, errors, latency, tokens and cost.\n- **Format and safety**: share of replies that fail code checks, blocked content, tool errors.\n- **Quality**: judge scores on a sample, retrieval scores, share of \"I do not know\".\n- **Behaviour**: thumbs down, edits, retries, abandonment, hand-offs to a person.\n\nUser behaviour is noisy and biased, but it is free and it covers everything. Explicit ratings come from very few users.\n\n### Averages hide pain\nReport percentiles for latency: the 95th percentile is what one request in twenty is worse than.\n\n### Alerts\nAlert on what someone will act on, with a threshold and an owner. Use rates over a window with a minimum number of requests, so that one failure at night does not page anyone.\n\n### Drift\nInputs change: new topics, a new language, a new product. Watch length, language and topic mix, and questions that retrieval cannot answer. A model provider can also change behaviour, so run your fixed set on a schedule.\n\n### Close the loop\nReview a sample of bad and random cases every week, turn failures into test cases, and record what was fixed. Monitoring that does not lead to action is decoration.\n\nSegment every signal by feature, version and user group. A problem that affects one language or one new release can vanish inside the overall figure. Record the baseline before a change goes out, so that there is something to compare with afterwards.\n\n### Common mistakes\nOnly system metrics, judging every response with an expensive model, no baseline to compare with, and dashboards nobody opens.",
  example: { kind: "python",
      code: r`import math
latency = [800] * 90 + [1500] * 4 + [9000] * 6
def pct(values, p):
    ordered = sorted(values)
    return ordered[math.ceil(p / 100 * len(ordered)) - 1]
print('mean', sum(latency) / len(latency))
print('p50', pct(latency, 50), 'p95', pct(latency, 95))
down, rated = 6, 40
print('thumbs down', f'{down / rated:.0%} of rated, {down / 1000:.1%} of all 1000 replies')`,
      output: "mean 1320.0\np50 800 p95 9000\nthumbs down 15% of rated, 0.6% of all 1000 replies",
      steps: ["Most requests are fast and a few are very slow.", "The mean looks acceptable and describes nobody.", "The 95th percentile shows the slow tail that users complain about.", "A feedback rate depends on the denominator: only 40 of 1,000 replies were rated."] },
  practice: [
    { kind: "choice", prompt: "Which is the best early sign that users find answers unhelpful?",
      options: ["A rise in rephrasing the same question and asking for a person", "Lower server memory", "Fewer deployments", "A system prompt that has grown longer with each release the team ships"],
      answer: [0], why: "Behaviour changes show dissatisfaction from all users, not only those who rate." },
    { kind: "python", prompt: "Write `error_alert(window, limit, minimum)`: `window` is a list of booleans, True for an error. Alert only if there are at least `minimum` requests and the error share is above `limit`.",
      starter: r`def error_alert(window, limit, minimum):
    return any(window)`,
      solution: r`def error_alert(window, limit, minimum):
    return len(window) >= minimum and sum(window) / len(window) > limit`,
      tests: r`assert error_alert([True], 0.02, 50) is False
assert error_alert([True] * 3 + [False] * 97, 0.02, 50) is True
assert error_alert([True] * 2 + [False] * 98, 0.02, 50) is False` },
    { kind: "python", prompt: "`p95(values)` is wrong for unsorted data and can index past the end. Use the nearest-rank method: the value at position `ceil(0.95 * n)`, counting from 1.", bug: true,
      starter: r`def p95(values):
    return values[int(0.95 * len(values))]`,
      solution: r`import math
def p95(values):
    ordered = sorted(values)
    return ordered[math.ceil(0.95 * len(ordered)) - 1]`,
      tests: r`assert p95([5]) == 5
assert p95(list(range(100, 0, -1))) == 95
assert p95([3, 1, 2]) == 3` },
  ],
  held: { kind: "python", prompt: "Write `drifted(base, now, limit)`: each is a dict topic to count. Return sorted topics whose share changed by more than `limit`.",
      starter: r`def drifted(base, now, limit):
    return []`,
      solution: r`def drifted(base, now, limit):
    b, n = sum(base.values()), sum(now.values())
    return sorted(t for t in set(base) | set(now)
                  if abs(now.get(t, 0) / n - base.get(t, 0) / b) > limit)`,
      tests: r`assert drifted({'a': 80, 'b': 20}, {'a': 40, 'b': 10, 'c': 50}, 0.2) == ['a', 'c']
assert drifted({'a': 5}, {'a': 9}, 0.1) == []` },
  interview: [
    { q: "What do you monitor for an LLM feature?",
      weak: "Uptime and latency.",
      strong: "Errors, latency percentiles and cost; code check failures and blocked content; sampled judge scores and retrieval quality; and user behaviour such as retries and hand-offs. Each alert has an owner, and failures feed the test set.",
      points: ["system, quality, behaviour", "sampling", "action"],
      followups: [["Judge every response?", "Usually a sample, plus every flagged case, because of cost and delay."], ["How do you know a change helped?", "Compare the same signals before and after, ideally with a split of traffic."], ["No one gives feedback.", "Use implicit signals and review random samples; do not treat silence as satisfaction."]] },
    { q: "Why percentiles rather than the average latency?",
      weak: "They are smaller.",
      strong: "Latency has a long tail; the average hides the slow requests that hurt users and often belong to the largest customers.",
      points: ["long tail", "user experience"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 10, Monitoring and Observability", "date": "24 December 2026"},
});
