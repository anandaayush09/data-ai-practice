import { d, r } from '../../schema';
export default d({
  teach: "Context engineering is deciding **what goes into the model's window** on each call, and in what form. In agents it matters as much as the wording of the prompt.\n\n### The sources\nInstructions, the user's request, conversation history, retrieved passages, tool definitions, tool results, saved notes about the user and the current state of the task.\n\n### The goal\nThe smallest set of tokens that lets the model do this step well. Extra material costs money and time and can distract.\n\n### Techniques\n- **Select**: retrieve the relevant passages and only the tools this step needs.\n- **Compress**: summarise old turns; return ten fields from a tool, not two hundred.\n- **Offload**: keep large results in a file or store and pass a reference the model can read when needed.\n- **Isolate**: give a side task to a separate call with its own context and take back only the result.\n- **Order**: stable material first for caching; the current question last.\n\n### Budgets and priority\nGive each source a share of the window and decide what is dropped first. Never drop the system rules or the current question.\n\n### Observe\nLog exactly what was sent. When an answer is wrong, first ask whether the needed information was in the context at all, and whether it was findable.\n\nTreat the assembled context as the thing you debug. Print it for a failing case and read it as if you knew nothing else; the missing or misleading piece is usually obvious on reading.\n\n### Common mistakes\n- Dumping whole documents and raw API replies.\n- Stale summaries that contradict newer facts.\n- Untrusted text mixed with instructions.\n- Changing the start of the prompt each call and losing the cache.",
  example: { kind: "python",
      code: r`items = [('rules', 1, 200), ('question', 1, 50), ('passage A', 2, 400), ('old history', 4, 900), ('passage B', 3, 450), ('user note', 2, 60)]
budget = 1200
used, chosen = 0, []
for name, priority, size in sorted(items, key=lambda i: i[1]):
    if used + size <= budget:
        chosen.append(name)
        used += size
    else:
        print('left out:', name, size)
print(chosen, used)`,
      output: "left out: old history 900\n['rules', 'question', 'passage A', 'user note', 'passage B'] 1160",
      steps: ["Each item has a priority and a size.", "Items are taken in order of priority while they fit.", "The long old history does not fit and is left out.", "What remains is within budget and includes the rules and question."] },
  practice: [
    { kind: "choice", prompt: "A tool returns 40,000 tokens of JSON and you need three fields. What is best?",
      options: ["Return only those fields to the model from your code", "Send it all, so that nothing is lost on the way there", "Ask the model to ignore the fields it does not need", "Move to a model that has a larger context window"],
      answer: [0], why: "Filter in code; it is cheaper and clearer." },
    { kind: "python", prompt: "Write `pick_fields(record, fields)`: a new dict with only those fields that exist.",
      starter: r`def pick_fields(record, fields):
    return record`,
      solution: r`def pick_fields(record, fields):
    return {f: record[f] for f in fields if f in record}`,
      tests: r`r = {'a': 1, 'b': 2, 'c': 3}
assert pick_fields(r, ['a', 'z', 'c']) == {'a': 1, 'c': 3}
assert len(r) == 3` },
    { kind: "python", prompt: "This clips a long tool result by cutting the end, which loses the error message printed last. Keep the first `head` and last `tail` characters with `...` between.", bug: true,
      starter: r`def clip(text, head, tail):
    return text[:head + tail]`,
      solution: r`def clip(text, head, tail):
    if len(text) <= head + tail:
        return text
    return text[:head] + '...' + text[len(text) - tail:]`,
      tests: r`assert clip('abcdefghij', 2, 3) == 'ab...hij'
assert clip('abc', 2, 3) == 'abc'
assert clip('abcdef', 3, 0) == 'abc...'` },
  ],
  held: { kind: "python", prompt: "Write `offload(result, limit, store)`: if the string is longer than limit, save it in `store` under `ref1`, `ref2`, … and return `saved as refN`; else return it.",
      starter: r`def offload(result, limit, store):
    return result`,
      solution: r`def offload(result, limit, store):
    if len(result) <= limit:
        return result
    key = f'ref{len(store) + 1}'
    store[key] = result
    return f'saved as {key}'`,
      tests: r`s = {}
assert offload('ab', 5, s) == 'ab' and s == {}
assert offload('abcdefg', 5, s) == 'saved as ref1'
assert offload('hijklmn', 5, s) == 'saved as ref2'
assert s['ref2'] == 'hijklmn'` },
  interview: [
    { q: "An agent works well for five steps and badly after thirty. Why?",
      weak: "The model gets tired.",
      strong: "The context fills with old tool results and abandoned attempts, so the goal is diluted. I compact or summarise, keep a structured task state, offload large results and isolate subtasks.",
      points: ["context growth", "state outside history", "compact or isolate"],
      followups: [["What must survive compaction?", "The goal, constraints, decisions, identifiers and what is left to do."], ["How do you test compaction?", "Run long tasks and check the agent still knows earlier facts and does not repeat work."], ["When would you split into several agents?", "When subtasks need different context and can report back briefly."]] },
    { q: "Context engineering against prompt engineering?",
      weak: "They are the same.",
      strong: "Prompt engineering is the wording of instructions; context engineering is choosing and shaping everything the model sees, mostly by code, at each step.",
      points: ["wording versus selection", "per step"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 6, RAG and Agents: memory and context", "date": "24 December 2026"},
});
