import { d, r } from '../../schema';
export default d({
  teach: "A **chain**, or workflow, follows steps that you wrote in code. An **agent** lets the model choose the next action, looks at the result and chooses again until it decides it is done.\n\n### What freedom costs\nEach free choice is a chance to go wrong, and mistakes compound. A step that is right 95% of the time gives about 60% over ten steps if every step must succeed. An agent also costs more, takes longer and is harder to test, because two runs may take different paths.\n\n### Choose the simplest thing that works\n1. Ordinary code, when rules describe the task.\n2. One model call, for reading or writing text.\n3. A chain, when the steps are known in advance.\n4. A router that picks one of a few chains.\n5. An agent, only when the next step depends on what the last one found.\n\n### Questions to ask\n- Can you draw the steps before seeing the input? Then draw them in code.\n- Can a result be checked? Agents work better with a clear test of success, such as tests that pass.\n- What does a wrong action cost? If it cannot be undone, keep a person or a fixed rule in charge of it.\n- How fast must the answer be?\n\n### In an interview\nSay what you would build first and what would make you move up a level: \"a chain with three steps; if more than a fifth of tickets need a fourth step that I cannot predict, I would consider an agent for those only.\"\n\n### Common mistakes\n- Calling any use of a model an agent.\n- Judging an agent from one successful demo.\n- Giving an agent a task that has one known path.\n- Forgetting that a mixed design is allowed: fixed steps outside, one free step inside.",
  example: { kind: "python",
      code: r`per_step = 0.95
for steps in [1, 3, 5, 10, 20]:
    print(f'{steps:>2} steps: {per_step ** steps:.2f}')`,
      output: "1 steps: 0.95\n 3 steps: 0.86\n 5 steps: 0.77\n10 steps: 0.60\n20 steps: 0.36",
      steps: ["Assume each step succeeds 95% of the time.", "All steps must succeed, so the rates multiply.", "Ten steps already fail four times in ten.", "Fewer free steps is the cheapest way to gain reliability."] },
  practice: [
    { kind: "choice", prompt: "Which of these is a fixed chain rather than an agent?",
      options: ["Extract fields from an invoice, check the totals, then save the record", "Investigate an outage, picking which logs to read from what is found", "Research a company, deciding what to search for after each result", "Fix a failing test, choosing which files to open and edit as it goes"],
      answer: [0], why: "Its steps are known before the input is seen." },
    { kind: "python", prompt: "Write `design(rules_only, path_known, can_undo)`: return `\"code\"` when rules describe the task; otherwise `\"chain\"` when the path is known; otherwise `\"agent\"`, or `\"agent with approval\"` when actions cannot be undone.",
      starter: r`def design(rules_only, path_known, can_undo):
    return 'agent'`,
      solution: r`def design(rules_only, path_known, can_undo):
    if rules_only:
        return 'code'
    if path_known:
        return 'chain'
    return 'agent' if can_undo else 'agent with approval'`,
      tests: r`assert design(True, True, True) == 'code'
assert design(False, True, False) == 'chain'
assert design(False, False, True) == 'agent'
assert design(False, False, False) == 'agent with approval'` },
    { kind: "python", prompt: "A report claims a pipeline is 90% reliable because its three steps average 90%. Fix `end_to_end(rates)`.", bug: true,
      starter: r`def end_to_end(rates):
    return round(sum(rates) / len(rates), 3)`,
      solution: r`def end_to_end(rates):
    out = 1.0
    for r in rates:
        out *= r
    return round(out, 3)`,
      tests: r`assert end_to_end([0.9, 0.9, 0.9]) == 0.729
assert end_to_end([1.0, 0.5]) == 0.5
assert end_to_end([]) == 1.0` },
  ],
  held: { kind: "python", prompt: "Write `max_steps(per_step, target)`: the largest number of steps for which `per_step ** n` is still at least `target`. `per_step` is below 1.",
      starter: r`def max_steps(per_step, target):
    return 10`,
      solution: r`def max_steps(per_step, target):
    n = 0
    while per_step ** (n + 1) >= target:
        n += 1
    return n`,
      tests: r`assert max_steps(0.95, 0.8) == 4
assert max_steps(0.99, 0.9) == 10
assert max_steps(0.5, 0.9) == 0` },
  interview: [
    { q: "Your manager wants an agent to process supplier invoices. How do you respond?",
      weak: "Agents are powerful, so I would build one.",
      strong: "The steps are known: read, extract, validate, match and post. I would build a chain with code checks, send mismatches to a person, and measure. An agent only helps if exceptions need open investigation.",
      points: ["steps are known so chain", "checks in code", "measure before adding freedom"],
      followups: [["Exceptions are 15% of invoices and each is different.", "Keep the chain for the rest and give only the exceptions to an agent with read-only tools that proposes a fix for a person to approve."], ["How would you know the agent helps?", "Compare resolution rate, time and cost per exception with the manual process on the same cases."], ["The agent is right nine times in ten.", "Ask what the tenth costs. If it is a wrong payment, keep approval and checks before anything is posted."]] },
    { q: "Why do long agent runs fail more often?",
      weak: "The model gets tired.",
      strong: "Errors compound across steps, a wrong early result steers later choices, and the context fills with material that distracts. I shorten runs, check results between steps and allow recovery.",
      points: ["errors compound", "context grows", "check between steps"] },
  ],
  checked: {"source": "Anthropic, Building effective agents", "url": "https://www.anthropic.com/engineering/building-effective-agents", "date": "24 December 2026"},
});
