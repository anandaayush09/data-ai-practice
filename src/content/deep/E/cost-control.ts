import { d, r } from '../../schema';
export default d({
  teach: "An agent's cost is the sum over all its steps, and each step usually sends the history again. Ten steps can cost far more than ten single calls.\n\n### Measure first\nRecord input and output tokens per step and per task. Judge **cost per successful task**, not per call: a cheap model that fails often can cost more once retries and people are counted.\n\n### Levers, roughly in order\n1. **Fewer steps:** better tools and clearer instructions.\n2. **Smaller context:** trim tool results, summarise old turns.\n3. **Prompt caching:** keep the fixed part first and unchanged, so repeated input is billed at a lower rate.\n4. **Routing:** a small model for easy work, a large one for hard work.\n5. **Answer without a model** where rules or a stored answer are enough.\n6. **Batch** work that can wait.\n\n### Latency\nRun independent calls in parallel, stream the answer, and cut steps. Caching helps here too.\n\n### Guard rails\nA budget per task, per user and per day, with alerts. A runaway loop or an abusive user should hit a limit, not an invoice.\n\n### Trade with evidence\nEvery saving can lower quality. Keep a test set and check success before and after each change. Say the numbers: \"cost per resolved ticket fell from 6 to 4 rupees and success stayed at 82%\".\n\n### Common mistakes\n- Optimising price per token and ignoring the number of steps.\n- Putting the date or user name at the start of the prompt, which breaks caching.\n- No per-user limit.\n- Cutting context until answers get worse.",
  example: { kind: "python",
      code: r`fixed, growth, steps = 4000, 1000, 6
plain = cached = 0
for k in range(steps):
    size = fixed + growth * k
    plain += size
    old = size - growth if k else 0
    cached += old * 0.1 + (size - old)
print('billed input, no cache :', plain)
print('billed input, cached   :', round(cached))
print('saving                 :', f'{1 - cached / plain:.0%}')`,
      output: "billed input, no cache : 39000\nbilled input, cached   : 12000\nsaving                 : 69%",
      steps: ["Each step resends the earlier context plus something new.", "Here cached input is assumed to cost a tenth.", "Only the new part is charged in full.", "Real rates and cache rules differ by provider."] },
  practice: [
    { kind: "choice", prompt: "Model A costs less per call than model B. What decides which is cheaper to use?",
      options: ["The cost for each successful task, counting failures and extra steps", "The price for each thousand tokens of input that the provider lists", "The size of the context window that each of the two models can accept", "The number of calls that each model allows you to make every minute"],
      answer: [0], why: "Failures, retries and step counts change the real cost." },
    { kind: "python", prompt: "Write `best(options)`: each option is `(name, cost_per_attempt, success_rate)`. Return the name with the lowest cost per success, ignoring any with rate 0.",
      starter: r`def best(options):
    return min(options, key=lambda o: o[1])[0]`,
      solution: r`def best(options):
    ok = [o for o in options if o[2] > 0]
    return min(ok, key=lambda o: o[1] / o[2])[0]`,
      tests: r`assert best([('small', 2, 0.4), ('large', 3, 0.9)]) == 'large'
assert best([('small', 1, 0.8), ('large', 3, 0.9)]) == 'small'
assert best([('dead', 0, 0), ('ok', 5, 0.5)]) == 'ok'` },
    { kind: "python", prompt: "The cache never hits, because the prompt starts with the time. Fix `build` so the fixed instructions come first.", bug: true,
      starter: r`def build(rules, now, question):
    return f'Time: {now}\n{rules}\n{question}'`,
      solution: r`def build(rules, now, question):
    return f'{rules}\nTime: {now}\n{question}'`,
      tests: r`a = build('RULES', '10:00', 'q1')
b = build('RULES', '10:05', 'q2')
assert a.startswith('RULES') and b.startswith('RULES')
assert '10:00' in a and a.endswith('q1')` },
  ],
  held: { kind: "python", prompt: "Write `trim_result(text, limit)`: if `text` is longer than `limit`, return its first `limit` characters followed by `\" [truncated N chars]\"`, where N is the number removed.",
      starter: r`def trim_result(text, limit):
    return text[:limit]`,
      solution: r`def trim_result(text, limit):
    if len(text) <= limit:
        return text
    return f'{text[:limit]} [truncated {len(text) - limit} chars]'`,
      tests: r`assert trim_result('abcdef', 10) == 'abcdef'
assert trim_result('abcdef', 4) == 'abcd [truncated 2 chars]'
assert trim_result('abcd', 4) == 'abcd'` },
  interview: [
    { q: "Your agent costs too much. What do you do, in order?",
      weak: "Switch to the cheapest model.",
      strong: "Measure cost per successful task and where the tokens go, then cut steps and context, use caching, route easy cases to a smaller model and batch what can wait, checking quality after each change.",
      points: ["measure first", "steps and context before model", "check quality"],
      followups: [["Where does it usually go?", "Resent history and large tool results, then retries and loops."], ["Caching is on but saves little.", "Something near the start changes, such as a timestamp or reordered tools, or calls are too far apart for the cache to live."], ["How do you stop one user running up a bill?", "Per-user and per-day budgets with rate limits and an alert."]] },
    { q: "How do you make an agent respond faster?",
      weak: "Buy a faster server.",
      strong: "Look at the trace: run independent calls in parallel, remove steps, use a smaller model where quality holds, cache, and stream the answer so the wait feels shorter.",
      points: ["parallel and fewer steps", "smaller model and caching", "streaming"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 10, AI Engineering Architecture and User Feedback", "date": "24 December 2026"},
});
