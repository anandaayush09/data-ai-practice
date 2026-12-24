import { c, r } from '../schema';
export default c({
  title: "Core syntax and truthiness",
  depth: "working",
  level: { da: 2 },
  understand: {
    what: "Variables are names bound to objects. Every value has a type, and `if`, `for` and `while` decide what runs. Empty things (`0`, `\"\"`, `[]`, `{}`, `None`) count as false.",
    why: "Every later topic assumes you read this without effort. Interviewers notice hesitation here quickly.",
    how: "Python runs top to bottom. Indentation marks blocks. `for x in items` walks any iterable, `enumerate` adds positions and `zip` pairs two sequences. f-strings format values: `f\"{price:.2f}\"`.",
    when: "Use `if items:` for emptiness and `if x is None:` to test for missing values.",
    misleads: "`if count:` treats a real zero the same as missing. When zero is a valid value, test `is None` explicitly.",
    code: r`scores = [88, 0, 92]
for i, s in enumerate(scores, start=1):
    print(f"{i}: {s}")
valid = [s for s in scores if s is not None]`,
  },
  practice: [
    { kind: "python", prompt: "Write `average(values)` that ignores `None` but keeps zeros, and returns `None` if nothing is left.",
      starter: r`def average(values):
    pass`,
      solution: r`def average(values):
    kept = [v for v in values if v is not None]
    return sum(kept) / len(kept) if kept else None`,
      tests: r`assert average([2, 0, 4]) == 2
assert average([None, 6]) == 6
assert average([None]) is None
assert average([0, 0]) == 0` },
    { kind: "python", bug: true, prompt: "This should count zero-value orders too. Find the bug.",
      starter: r`def count_orders(amounts):
    n = 0
    for a in amounts:
        if a:
            n += 1
    return n`,
      solution: r`def count_orders(amounts):
    return sum(1 for a in amounts if a is not None)`,
      tests: r`assert count_orders([10, 0, None, 5]) == 3` },
  ],
  interview: [{ q: "What is the difference between `is` and `==`?", weak: "They both compare two things.",
    strong: "`==` compares values by calling `__eq__`. `is` checks that two names point to the same object. I use `is` for `None` and other singletons, and `==` for values. Small integers and some strings are cached, so `is` can seem to work on them by accident.",
    points: ["value versus identity", "`is None`", "why `is` can accidentally work"] }],
  apply: [["Banking", "A balance of zero and a balance that failed to load must be handled differently."], ["Healthcare", "A reading of 0 is an alarm, a missing reading is a sensor fault."], ["Developer tools", "A config value of `False` should not be replaced by the default."]],
  cards: [["Which values are falsy in Python?", "`None`, `False`, zero, and empty strings, lists, tuples, dicts and sets."], ["How do you loop with positions?", "`for i, x in enumerate(items):`"]],
  more: "Official Python tutorial, sections 3 to 5.",
});
