import { d, r } from '../../schema';
export default d({
  teach: "Before choosing metrics, read what the system actually does. Error analysis turns a vague \"it is sometimes wrong\" into a ranked list of problems.\n\n### The process\n1. **Sample** traces: a random set, plus complaints and unusual ones. Around a hundred is a common starting point.\n2. **Open coding**: read each, mark pass or fail, and write a short note on what went wrong, in your own words, without a fixed list of labels.\n3. **Group** the notes into a handful of failure categories.\n4. **Count** them.\n5. **Decide**: fix the obvious ones at once, and build a check for those that will recur.\n6. Repeat until new traces stop showing new kinds of failure.\n\n### Note the first failure\nIn a chain of steps, a bad retrieval leads to a bad answer. Record the **first** thing that went wrong, or you will spend effort on symptoms.\n\n### Who reads\nSomeone who knows the domain. A model can help to sort notes, but if it does the reading you miss what you did not think to ask for.\n\n### Categories worth having\nSpecific and actionable: \"ignored the delivery date in the context\", not \"bad answer\". A category that maps to one kind of fix is useful.\n\n### Rank by harm too\nA rare wrong dosage matters more than a common clumsy sentence. Use frequency times severity.\n\n### Common mistakes\nStarting with generic scores such as \"helpfulness\", looking only at failures users reported, stopping after ten traces, and writing judges for problems that a one-line prompt fix would remove.",
  example: { kind: "python",
      code: r`from collections import Counter
notes = [('retrieval missed policy', 3), ('tone too casual', 1), ('retrieval missed policy', 3),
         ('invented a date', 5), ('tone too casual', 1), ('tone too casual', 1), ('tone too casual', 1)]
count = Counter(n for n, _ in notes)
severity = dict(notes)
print(count.most_common())
print(sorted(count, key=lambda c: -count[c] * severity[c]))`,
      output: "[('tone too casual', 4), ('retrieval missed policy', 2), ('invented a date', 1)]\n['retrieval missed policy', 'invented a date', 'tone too casual']",
      steps: ["Each failed trace has a short category and a severity.", "By count alone, tone comes first.", "Weighted by severity, missed retrieval comes first and the invented date second.", "The ranking decides what to fix next."] },
  practice: [
    { kind: "choice", prompt: "A trace fails: the wrong document was retrieved and the answer then invented a figure. What do you record first?",
      options: ["The retrieval failure, as the first thing that went wrong", "Only that the final answer contained a figure that was wrong", "That the model is bad", "Nothing until it happens twice"],
      answer: [0], why: "Fixing retrieval may remove the downstream error." },
    { kind: "python", prompt: "Write `first_failures(traces)`: each trace is a list of `(step, ok)`. Return a dict counting the first failing step of each failed trace.",
      starter: r`def first_failures(traces):
    return {}`,
      solution: r`def first_failures(traces):
    out = {}
    for t in traces:
        for step, ok in t:
            if not ok:
                out[step] = out.get(step, 0) + 1
                break
    return out`,
      tests: r`t = [[('retrieve', False), ('answer', False)], [('retrieve', True), ('answer', False)], [('retrieve', True), ('answer', True)]]
assert first_failures(t) == {'retrieve': 1, 'answer': 1}` },
    { kind: "python", prompt: "`saturated(categories, window)` takes the category found in each reviewed trace, in order (`None` for a pass). Return True only if at least `window` traces follow the last **new** category. The code looks at whether any appear in the window at all. Fix it.", bug: true,
      starter: r`def saturated(categories, window):
    return not any(categories[-window:])`,
      solution: r`def saturated(categories, window):
    seen, last_new = set(), -1
    for i, c in enumerate(categories):
        if c is not None and c not in seen:
            seen.add(c)
            last_new = i
    return len(categories) - 1 - last_new >= window`,
      tests: r`assert saturated(['a', 'b', 'a', 'b', 'a'], 3) is True
assert saturated(['a', 'a', None, 'c'], 3) is False
assert saturated([None, None], 3) is False
assert saturated(['a'] + [None] * 5, 5) is True` },
  ],
  held: { kind: "python", prompt: "Write `rank(failures)`: each is `(category, count, severity)`; return category names by `count * severity`, highest first, ties by name.",
      starter: r`def rank(failures):
    return [f[0] for f in failures]`,
      solution: r`def rank(failures):
    return [c for c, n, s in sorted(failures, key=lambda f: (-f[1] * f[2], f[0]))]`,
      tests: r`assert rank([('tone', 10, 1), ('wrong_price', 3, 5), ('late', 5, 3)]) == ['late', 'wrong_price', 'tone']` },
  interview: [
    { q: "Your agent is 'sometimes wrong'. What do you do?",
      weak: "Try a better model.",
      strong: "Sample real traces, read them and note the first failure in each, group the notes into categories, count and weigh by harm, then fix the top one and add a check. I repeat until no new categories appear.",
      points: ["read traces", "categorise and count", "fix then measure"],
      followups: [["Why not start with an off-the-shelf metric?", "It may not measure the failures you have, and gives a number with no clear action."], ["How many traces?", "Start near a hundred and continue while new failure types appear."], ["The top category is retrieval. Next?", "Look at whether the document exists, was chunked sensibly, and ranked; each has a different fix."]] },
    { q: "Why should a domain expert review traces?",
      weak: "They have more time.",
      strong: "They can tell when an answer is plausible but wrong, which is exactly the failure an engineer or a model is likely to miss.",
      points: ["plausible but wrong", "defines correct"] },
  ],
  checked: {"source": "Evals for AI Engineers, chapter 3, Error Analysis", "date": "24 December 2026"},
});
