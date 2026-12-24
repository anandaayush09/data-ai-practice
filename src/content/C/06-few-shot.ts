import { c, r } from '../schema';
export default c({
  title: "Few-shot",
  depth: "working",
  understand: {
    what: "Showing a few example inputs with the outputs you want.",
    why: "Examples convey format and judgement calls faster than rules.",
    how: "Choose varied, correct examples including a hard one and a refusal; keep their format identical.",
    when: "A format or boundary is hard to describe.",
    alternatives: "Clearer instructions, a schema, or fine-tuning with many examples.",
    misleads: "The model may copy incidental details, such as length or a name, from a single example.",
    code: r`Input: ...\nOutput: ...\n\nInput: {new}\nOutput:`,
  },
  practice: [
    { kind: "python", prompt: "Write `shots(pool, k)`: from `(text, label)` pairs pick `k` examples cycling through the labels in order of first appearance, keeping each label's original order.",
      starter: r`def shots(pool, k):
    return pool[:k]`,
      solution: r`def shots(pool, k):
    groups = {}
    for t, l in pool:
        groups.setdefault(l, []).append((t, l))
    out, i = [], 0
    while len(out) < min(k, len(pool)):
        for g in groups.values():
            if i < len(g) and len(out) < k:
                out.append(g[i])
        i += 1
    return out`,
      tests: r`p = [("a", "x"), ("b", "x"), ("c", "x"), ("d", "y")]
assert shots(p, 2) == [("a", "x"), ("d", "y")]
assert shots(p, 10) == [("a", "x"), ("d", "y"), ("b", "x"), ("c", "x")]` },
  ],
  interview: [{ q: "When do you use few-shot examples?", weak: "Always, more is better.",
    strong: "When format or edge judgements are hard to state. I pick diverse ones, watch for the model copying them too closely, and weigh the extra tokens.",
    points: ["format and edge cases", "diversity", "token cost"] }],
  apply: [["Customer support", "Ticket labels."], ["Banking", "Transaction categories."], ["Cybersecurity", "Alert severity calls."]],
  cards: [["Risk of one example?", "The model imitates it too closely."], ["What should examples cover?", "Varied and borderline cases."]],
  more: "AI Engineering: in-context learning.",
});
