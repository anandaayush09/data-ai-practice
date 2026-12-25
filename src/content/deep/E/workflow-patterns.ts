import { d, r } from '../../schema';
export default d({
  teach: "Most useful systems are built from a few fixed shapes. Knowing their names lets you design in an interview without reaching for a free agent.\n\n### The patterns\n- **Prompt chaining:** one step feeds the next, with a check in code between them. Draft, check length, then translate.\n- **Routing:** classify the input, then send it to a prompt, model or chain built for that kind.\n- **Parallelisation:** split into independent parts and merge, or run the same check several times and vote.\n- **Orchestrator and workers:** one model decides the subtasks at run time, workers do them, and the results are combined.\n- **Evaluator and optimiser:** one step writes, another judges and gives feedback, until it passes or a limit is reached.\n\n### Choosing\nAsk whether the subtasks are known before the input arrives. If yes, use a chain or parallel calls. If they depend on the input, use an orchestrator. If there is a clear pass rule and feedback helps, add an evaluator loop.\n\n### Gates\nA **gate** is a programmatic check between steps: the JSON parses, the total adds up, the reply is under the limit. It stops a bad result spreading and costs almost nothing. Prefer a gate in code to asking a model to check itself.\n\n### Costs\nParallel calls reduce waiting and increase spend. An evaluator loop multiplies both. Measure whether the second round actually improves results before keeping it.\n\n### Common mistakes\n- Using an orchestrator when the subtasks never change.\n- Loops with no maximum number of rounds.\n- Voting with three identical prompts and expecting different errors.\n- Losing information by passing only a short summary between steps.",
  example: { kind: "python",
      code: r`def draft(topic): return f'Our {topic} is the best and cheapest ever made'
def gate(text): return 'best' not in text
def soften(text): return text.replace('the best and cheapest ever made', 'good value')
text = draft('kettle')
print('draft :', text)
print('passes:', gate(text))
if not gate(text):
    text = soften(text)
print('final :', text, '| passes:', gate(text))`,
      output: "draft : Our kettle is the best and cheapest ever made\npasses: False\nfinal : Our kettle is good value | passes: True",
      steps: ["Plain functions stand in for model calls.", "The gate is a rule in code: no unproven claim.", "Only a failing draft takes the extra step.", "The result is checked again before it leaves."] },
  practice: [
    { kind: "choice", prompt: "Customer emails are billing, delivery or technical, and each needs different instructions. Which pattern?",
      options: ["Routing, so that each kind goes to its own instructions and tools", "Orchestrator, so that a model invents new subtasks for every email", "Evaluator, so that a second model rewrites each reply until it passes", "Parallel voting, so that three copies of the same prompt each answer it"],
      answer: [0], why: "The kinds are known, so classify and route." },
    { kind: "python", prompt: "Write `vote(answers, need)`: return the most common answer if it appears at least `need` times, otherwise `\"review\"`.",
      starter: r`def vote(answers, need):
    return answers[0]`,
      solution: r`def vote(answers, need):
    if not answers:
        return 'review'
    best = max(set(answers), key=answers.count)
    return best if answers.count(best) >= need else 'review'`,
      tests: r`assert vote(['spam', 'ok', 'spam'], 2) == 'spam'
assert vote(['a', 'b', 'c'], 2) == 'review'
assert vote([], 1) == 'review'` },
    { kind: "python", prompt: "This orchestrator runs every subtask the planner returns, including repeats, without limit. Fix `orchestrate` to skip repeats and run at most `limit`, keeping order.", bug: true,
      starter: r`def orchestrate(plan, worker, limit):
    return [worker(t) for t in plan]`,
      solution: r`def orchestrate(plan, worker, limit):
    unique = list(dict.fromkeys(plan))
    return [worker(t) for t in unique[:limit]]`,
      tests: r`seen = []
out = orchestrate(['a', 'b', 'a', 'c', 'd'], lambda t: seen.append(t) or t.upper(), 3)
assert out == ['A', 'B', 'C']
assert seen == ['a', 'b', 'c']` },
  ],
  held: { kind: "python", prompt: "Write `chain(steps, value)`: `steps` is a list of `(fn, gate)`. Apply each `fn`; if its `gate` is false for the result, return `(False, index)`. Otherwise return `(True, value)`.",
      starter: r`def chain(steps, value):
    for fn, gate in steps:
        value = fn(value)
    return True, value`,
      solution: r`def chain(steps, value):
    for i, (fn, gate) in enumerate(steps):
        value = fn(value)
        if not gate(value):
            return False, i
    return True, value`,
      tests: r`s = [(lambda x: x + 1, lambda v: v > 0), (lambda x: x * 10, lambda v: v < 50)]
assert chain(s, 2) == (True, 30)
assert chain(s, 9) == (False, 1)
assert chain(s, -5) == (False, 0)` },
  interview: [
    { q: "When would you run model calls in parallel?",
      weak: "Always, because it is faster.",
      strong: "When the parts do not depend on each other, such as checking one document against several rules, or for several attempts that I then vote on. I watch rate limits and total cost.",
      points: ["independent parts", "sectioning or voting", "cost and rate limits"],
      followups: [["One of five parallel calls fails.", "Retry that one, and if it still fails return the others with the missing part marked, not a silent gap."], ["How do you merge conflicting answers?", "Decide the rule in advance: any flag wins for safety checks, majority for classification, and send ties to a person."], ["Latency did not improve. Why?", "The slowest call sets the time, and a later step may still be sequential. I would look at the trace."]] },
    { q: "What is the difference between an orchestrator and simple parallelisation?",
      weak: "They are the same.",
      strong: "In parallelisation the subtasks are fixed in code. An orchestrator lets a model decide the subtasks from the input, which is more flexible and harder to test, so it needs limits.",
      points: ["who decides subtasks", "limits and testing"] },
  ],
  checked: {"source": "Anthropic, Building effective agents", "url": "https://www.anthropic.com/engineering/building-effective-agents", "date": "24 December 2026"},
});
