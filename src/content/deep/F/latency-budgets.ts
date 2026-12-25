import { d, r } from '../../schema';
export default d({
  teach: "A **latency budget** shares a target response time among the steps, so each part has a limit it must meet.\n\n### Set the target\nState it as a percentile: \"95% of answers start within 1.5 seconds\". An average hides the slow requests that people complain about. For a chat, the time to the **first token** matters most; for a voice call, any silence over about a second feels broken.\n\n### Break it down\nList every step and measure it: network, sign in, retrieval, re-ranking, model wait, generation, checks. Generation time grows with the length of the output.\n\n### Reduce it\n- **Parallelise** independent steps: then only the slowest counts.\n- **Stream** the output so reading starts early.\n- **Shorten** the answer and the prompt.\n- Use a **smaller model** for easy requests.\n- **Cache** repeated work.\n- Do slow, unimportant work after replying.\n\n### Percentiles do not add\nThe 95th percentile of a whole request is not the sum of each step's 95th percentile, because steps are rarely all slow at once. Measure the whole, and use the steps to find where to work.\n\n### Protect it\nGive each call a **timeout** within the budget and decide what to do when it is hit: skip re-ranking, use a fallback or say you are still working.\n\n### A worked budget\nFor a 2 second target you might give 100 ms to sign-in and checks, 300 ms to retrieval, 200 ms to re-ranking and the rest to the model's first words. Each owner then knows their limit.\n\n### Common mistakes\n- Quoting averages.\n- Optimising a step that is a small share.\n- Running independent calls one by one.\n- No timeout, so one slow service sets your latency.",
  example: { kind: "python",
      code: r`import statistics
times = [0.8] * 90 + [6.0] * 10
times.sort()
def pct(p):
    return times[int(p / 100 * len(times)) - 1]
print('mean:', round(statistics.mean(times), 2))
print('p50 :', pct(50))
print('p95 :', pct(95))`,
      output: "mean: 1.32\np50 : 0.8\np95 : 6.0",
      steps: ["Ninety requests are quick and ten are slow.", "The mean looks acceptable.", "The median shows the usual case.", "The 95th percentile shows what the unlucky users get."] },
  practice: [
    { kind: "choice", prompt: "Retrieval takes 300 ms and a permission check 200 ms, and neither needs the other. Run them in parallel and what is the time?",
      options: ["About 300 ms, because the pair finishes when the slower one finishes", "About 500 ms, because the two amounts of work still have to be added", "About 200 ms, because the faster one is enough to carry on with alone", "About 250 ms, because the time is shared out evenly between the two"],
      answer: [0], why: "The slowest branch sets the time." },
    { kind: "python", prompt: "Write `percentile(values, p)` by nearest rank: sort, then take item number `ceil(p / 100 * n)`, counting from 1.",
      starter: r`import math
def percentile(values, p):
    return sum(values) / len(values)`,
      solution: r`import math
def percentile(values, p):
    s = sorted(values)
    return s[max(1, math.ceil(p / 100 * len(s))) - 1]`,
      tests: r`v = [5, 1, 4, 2, 3]
assert percentile(v, 50) == 3
assert percentile(v, 95) == 5
assert percentile(v, 20) == 1
assert percentile([7], 99) == 7` },
    { kind: "python", prompt: "This estimate adds steps that run in parallel. Fix `total`: each stage is a list of step times that run together, and stages run in turn.", bug: true,
      starter: r`def total(stages):
    return sum(sum(s) for s in stages)`,
      solution: r`def total(stages):
    return sum(max(s) for s in stages if s)`,
      tests: r`assert total([[20], [300, 200], [1000]]) == 1320
assert total([[5, 5, 5]]) == 5
assert total([]) == 0` },
  ],
  held: { kind: "python", prompt: "Write `over(measured, budget)`: both map step to milliseconds. Return steps over budget, worst excess first; a step without a budget counts as budget 0.",
      starter: r`def over(measured, budget):
    return []`,
      solution: r`def over(measured, budget):
    extra = {k: v - budget.get(k, 0) for k, v in measured.items()}
    return sorted((k for k in extra if extra[k] > 0), key=lambda k: -extra[k])`,
      tests: r`m = {'model': 1900, 'search': 400, 'auth': 10, 'new': 50}
b = {'model': 1500, 'search': 150, 'auth': 20}
assert over(m, b) == ['model', 'search', 'new']` },
  interview: [
    { q: "Users say the assistant is slow, but the average response time looks fine. What do you do?",
      weak: "Tell them the average is fine.",
      strong: "Look at percentiles and time to first token, split by request type, and read traces of the slowest ones. Then parallelise, stream, shorten or set timeouts on the step that dominates the tail.",
      points: ["percentiles not averages", "traces of slow requests", "fix the dominant step"],
      followups: [["The slow ones are long documents.", "Give that route its own budget, show progress, and consider splitting or doing it in the background."], ["One dependency is slow now and then.", "Time it out, fall back without it and record how often that happens."], ["How do you keep it fast?", "A latency target in monitoring with alerts, and a latency check in release testing."]] },
    { q: "What is time to first token and why care?",
      weak: "The total time of the answer.",
      strong: "The wait before the first output appears. With streaming it decides how fast the product feels, and it depends on queueing and prompt length.",
      points: ["wait before first output", "perceived speed with streaming"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 9, Inference Optimization", "date": "24 December 2026"},
});
