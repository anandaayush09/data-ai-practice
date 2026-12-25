import { d, r } from '../../schema';
export default d({
  teach: "A feature that costs too much per use does not survive success. Measure cost per request from the start.\n\n### Where it comes from\nInput tokens, output tokens and, for some models, reasoning tokens, each priced differently; retrieval and embedding; tools; retries and judges. Output tokens usually cost several times more than input. Agents multiply everything, because each step sends the history again, so input grows with every turn.\n\n### Record it\nFor each call store feature, model, tokens in and out and cache hits. Price them from one table that you update when prices change. Then report cost per request, per user and per successful task.\n\n### Set limits\nA budget and an alert on daily spend, a cap on agent steps and output length, rate limits per user, and a kill switch.\n\n### Lower it, in order\n1. Remove waste: repeated calls, oversized context, failed retries.\n2. Use **prompt caching** for long fixed prefixes, keeping the stable part first.\n3. Cache answers to identical requests where that is safe.\n4. Batch work that need not be immediate.\n5. Send easy cases to a smaller model and hard ones to a larger.\n6. Shorten outputs.\nEach step needs the evaluation set, so that a saving does not quietly cost quality.\n\n### Judge the right number\nCheaper per call is not cheaper if the task then needs more turns or a person. Compare cost per **completed** task.\n\n### Common mistakes\nNo per-feature breakdown, unbounded loops, sending whole documents when a paragraph would do, and optimising tokens before anyone uses the feature.",
  example: { kind: "python",
      code: r`price_in, price_out = 3 / 1_000_000, 15 / 1_000_000   # example prices per token
def call(tokens_in, tokens_out):
    return tokens_in * price_in + tokens_out * price_out
history, total = 2000, 0.0
for step in range(1, 6):
    cost = call(history, 300)
    total += cost
    print('step', step, 'input', history, 'cost', round(cost, 4))
    history += 300 + 1500
print('total', round(total, 4), 'vs five separate calls', round(5 * call(2000, 300), 4))`,
      output: "step 1 input 2000 cost 0.0105\nstep 2 input 3800 cost 0.0159\nstep 3 input 5600 cost 0.0213\nstep 4 input 7400 cost 0.0267\nstep 5 input 9200 cost 0.0321\ntotal 0.1065 vs five separate calls 0.0525",
      steps: ["Each agent step sends the whole history again.", "The reply and a tool result of 1,500 tokens are added after every step.", "Input grows from 2,000 to over 9,000 tokens in five steps.", "The run costs about twice as much as five independent calls."] },
  practice: [
    { kind: "choice", prompt: "An agent's cost per task doubled with no change in traffic. What is the most useful first look?",
      options: ["Tokens and number of steps per task, by version", "The office internet bill", "The total number of users who have ever registered", "The colour of the dashboard"],
      answer: [0], why: "Longer context or more steps explain most jumps." },
    { kind: "python", prompt: "Write `cost_per_success(tasks)`: each task is `(cost, succeeded)`. Return total cost divided by successes, or `None` if there are none.", bug: true,
      starter: r`def cost_per_success(tasks):
    return sum(c for c, _ in tasks) / len(tasks)`,
      solution: r`def cost_per_success(tasks):
    wins = sum(1 for _, ok in tasks if ok)
    return sum(c for c, _ in tasks) / wins if wins else None`,
      tests: r`assert cost_per_success([(1, True), (1, False), (2, True)]) == 2
assert cost_per_success([(1, False)]) is None` },
    { kind: "python", prompt: "Write `trim(messages, limit)`: messages are `(role, tokens)`. Keep the first (system) message and as many of the most recent as fit within `limit` total tokens, in order.",
      starter: r`def trim(messages, limit):
    return messages`,
      solution: r`def trim(messages, limit):
    head, rest = messages[0], messages[1:]
    used, kept = head[1], []
    for m in reversed(rest):
        if used + m[1] > limit:
            break
        used += m[1]
        kept.append(m)
    return [head] + kept[::-1]`,
      tests: r`m = [('system', 10), ('user', 50), ('assistant', 30), ('user', 20)]
assert trim(m, 65) == [m[0], m[2], m[3]]
assert trim(m, 500) == m
assert trim(m, 10) == [m[0]]` },
  ],
  held: { kind: "python", prompt: "Write `over_budget(daily, factor)`: given daily costs, return the indices of days above `factor` times the average of all previous days.",
      starter: r`def over_budget(daily, factor):
    return []`,
      solution: r`def over_budget(daily, factor):
    return [i for i in range(1, len(daily)) if daily[i] > factor * sum(daily[:i]) / i]`,
      tests: r`assert over_budget([10, 10, 25, 10], 2) == [2]
assert over_budget([5], 2) == []` },
  interview: [
    { q: "Your LLM bill doubled. What do you do?",
      weak: "Switch to a cheaper model.",
      strong: "Break cost down by feature, model and version, and tokens by input and output. Look for more traffic, longer context, retries or loops. Fix waste first, then caching and routing, checking quality on the evaluation set.",
      points: ["break it down", "waste first", "protect quality"],
      followups: [["Why do agents cost so much?", "History and tool results are resent each step, so input grows with the number of turns."], ["What does prompt caching need?", "A long identical prefix, so stable instructions go first and changing content last."], ["How do you stop a runaway loop?", "A step limit, a per-task budget and detection of repeated identical calls."]] },
    { q: "Which number would you report to the business?",
      weak: "Total tokens.",
      strong: "Cost per successful task or per active user, next to the value it produces.",
      points: ["per outcome", "tied to value"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 10, AI Engineering Architecture, and provider pricing pages", "date": "24 December 2026"},
});
