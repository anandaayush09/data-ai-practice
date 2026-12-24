import { c, r } from '../schema';
export default c({
  title: "Regression evals in CI",
  depth: "working",
  understand: {
    what: "Running the evaluation set automatically when a prompt, model or code changes, and blocking a release that gets worse.",
    why: "A fix for one case often breaks another.",
    how: "Run fast code checks on every change and the model-graded set on release; set thresholds per category; compare with the current version, not an absolute.",
    when: "Once something is in use.",
    alternatives: "Manual spot checks, which miss things.",
    misleads: "Model outputs vary between runs; a tiny drop may be noise. Critical cases should be must-pass, not averaged.",
    code: r`assert not critical_failures and all(new[t] >= old[t] - 0.02 for t in old)`,
  },
  practice: [
    { kind: "python", prompt: "Write `gate(old, new, must, failed, slack=0.02)`: pass only if no id in `must` is in `failed`, and every tag in `old` has `new[tag] >= old[tag] - slack` (a missing tag fails).",
      starter: r`def gate(old, new, must, failed, slack=0.02):
    return sum(new.values()) >= sum(old.values())`,
      solution: r`def gate(old, new, must, failed, slack=0.02):
    return not (set(must) & set(failed)) and all(t in new and new[t] >= old[t] - slack for t in old)`,
      tests: r`assert gate({"a": .9}, {"a": .89}, [], [])
assert not gate({"a": .9, "b": .5}, {"a": 1.0, "b": .3}, [], [])
assert not gate({"a": .9}, {"a": 1.0}, ["x"], ["x"])
assert not gate({"a": .9, "b": .5}, {"a": .9}, [], [])` },
  ],
  interview: [{ q: "How do you stop a prompt change from breaking things?", weak: "Test a few examples by hand.",
    strong: "The prompt is versioned code. CI runs the evaluation set, compares by category with the current version, requires critical cases to pass, and keeps the results with the change.",
    points: ["versioned", "compare by category", "must-pass cases"] }],
  apply: [["Developer tools", "Gate a model upgrade."], ["Customer support", "Gate a tone change."], ["Banking", "Must-pass compliance cases."]],
  cards: [["Compare against what?", "The current version's scores."], ["How are critical cases treated?", "Each must pass."]],
  more: "Practical MLOps: continuous delivery.",
});
