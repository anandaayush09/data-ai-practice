import { d, r } from '../../schema';
export default d({
  teach: "A prompt is code that fails quietly. Run the evaluations automatically on every change, so a regression is seen before users see it.\n\n### What runs when\n- **Every commit**: unit tests, code checks and a small set of cases, fast and cheap.\n- **Before release**: the full set, including model judges.\n- **Scheduled**: the set again on the same version, to notice changes outside your code, such as a provider updating a model or documents changing.\n\n### The gate\nDecide the rule before looking:\n- cases that must **always** pass, such as safety and legal ones;\n- no category falls more than a set amount below the current version;\n- cost and latency stay within limits.\n\n### Randomness\nThe same input can give different outputs. Fix what you can, run important cases several times and require a pass rate, and treat a difference of one or two cases on a small set as noise.\n\n### Compare fairly\nSame cases, same judge, same model settings. Change one thing at a time, and keep the results with the version that produced them.\n\n### When it fails\nRead the failing cases. Either fix the change, or, if the old expectation was wrong, update the case in the same review with a reason. Never lower the threshold just to get through.\n\n### Keep it affordable\nCache outputs for unchanged inputs, run judges on changed categories and use a smaller model where it has been validated.\n\n### Common mistakes\nOnly an overall average, flaky gates that people learn to ignore, and pinning nothing, so that nobody knows which model version produced last month's score.",
  example: { kind: "python",
      code: r`old = {'faq': 0.95, 'refund': 0.90, 'attack': 1.00}
new = {'faq': 0.99, 'refund': 0.80, 'attack': 1.00}
mean = lambda d: round(sum(d.values()) / len(d), 3)
print('average', mean(old), '->', mean(new))
dropped = [t for t in old if new.get(t, 0) < old[t] - 0.02]
print('dropped', dropped)
print('ship' if not dropped else 'block')`,
      output: "average 0.95 -> 0.93\ndropped ['refund']\nblock",
      steps: ["The new version is better on FAQs and worse on refunds.", "The average barely moves, from 0.95 to 0.93.", "The per-category rule sees refunds fall by ten points.", "The release is blocked for a reason a person can read."] },
  practice: [
    { kind: "choice", prompt: "A gate fails one run in five with no change to the system. What should you do?",
      options: ["Measure the variation and require a pass rate over repeated runs", "Rerun the gate until it passes once, then record that as the result", "Delete the gate", "Lower every threshold to zero"],
      answer: [0], why: "A flaky gate gets ignored; make it reflect the real variation." },
    { kind: "python", prompt: "Write `pass_rate(run, case, n)`: call `run(case)` n times and return the share that returned True, counting an exception as a failure.",
      starter: r`def pass_rate(run, case, n):
    return float(run(case))`,
      solution: r`def pass_rate(run, case, n):
    good = 0
    for _ in range(n):
        try:
            good += bool(run(case))
        except Exception:
            pass
    return good / n`,
      tests: r`seq = iter([True, False, True, 'boom'])
def run(c):
    v = next(seq)
    if v == 'boom':
        raise RuntimeError
    return v
assert pass_rate(run, 1, 4) == 0.5` },
    { kind: "python", prompt: "`release(results, must_pass)` should block if any must-pass case failed **or is missing** from the results. A missing case passes silently. Fix it.", bug: true,
      starter: r`def release(results, must_pass):
    return all(results[c] for c in must_pass if c in results)`,
      solution: r`def release(results, must_pass):
    return all(results.get(c) is True for c in must_pass)`,
      tests: r`assert release({'a': True, 'b': True}, ['a', 'b']) is True
assert release({'a': True}, ['a', 'b']) is False
assert release({'a': False}, ['a']) is False` },
  ],
  held: { kind: "python", prompt: "Write `changed(old, new)`: each maps case id to passed. Return `(broke, fixed)` as sorted lists of ids present in both.",
      starter: r`def changed(old, new):
    return [], []`,
      solution: r`def changed(old, new):
    both = old.keys() & new.keys()
    return (sorted(i for i in both if old[i] and not new[i]),
            sorted(i for i in both if not old[i] and new[i]))`,
      tests: r`assert changed({1: True, 2: False, 3: True}, {1: False, 2: True, 3: True, 4: True}) == ([1], [2])` },
  interview: [
    { q: "How do you stop a prompt change from breaking things?",
      weak: "Try a few examples by hand.",
      strong: "Version the prompt and run a fixed evaluation set in CI, with must-pass cases, per-category thresholds against the current version and cost and latency limits. A failure blocks the merge and I read the cases.",
      points: ["versioned", "thresholds and must-pass", "blocks release"],
      followups: [["The provider changes the model under you.", "Pin model versions where possible and run the set on a schedule to detect drift."], ["The full set takes an hour.", "A fast subset on every change, the full set nightly and before release, with parallel calls."], ["A case fails but the new answer is better.", "Update the expectation in the same review and record why."]] },
    { q: "What should a must-pass case be?",
      weak: "The easiest ones.",
      strong: "One whose failure is unacceptable however good the average is, such as leaking data or approving a forbidden action.",
      points: ["unacceptable failure", "not averaged"] },
  ],
  checked: {"source": "Evals for AI Engineers, chapter 9, Continuous Integration and Deployment", "date": "24 December 2026"},
});
