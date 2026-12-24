import { c, r } from '../schema';
export default c({
  title: "Validating a judge",
  depth: "working",
  understand: {
    what: "Measuring how often the judge agrees with expert labels, separately for passes and failures.",
    why: "An unchecked judge gives confident wrong numbers.",
    how: "Label examples yourself, split them: some to write the judge, the rest to measure. Report true positive and true negative rates, read the disagreements, revise, and recheck on held-out data.",
    when: "Before relying on any judge and after changing its model or prompt.",
    alternatives: "Keep humans in the loop for high-stakes grading.",
    misleads: "Accuracy looks high when almost everything passes: a judge that always says pass scores 95%.",
    code: r`TPR = judge pass among human pass;  TNR = judge fail among human fail`,
  },
  practice: [
    { kind: "python", prompt: "Write `rates(human, judge)` for two lists of booleans (True = pass). Return `(tpr, tnr)`, with None for a rate with no examples.",
      starter: r`def rates(human, judge):
    a = sum(h == j for h, j in zip(human, judge)) / len(human)
    return (a, a)`,
      solution: r`def rates(human, judge):
    pos = [j for h, j in zip(human, judge) if h]
    neg = [j for h, j in zip(human, judge) if not h]
    return (sum(pos) / len(pos) if pos else None,
            sum(not j for j in neg) / len(neg) if neg else None)`,
      tests: r`assert rates([True] * 19 + [False], [True] * 20) == (1.0, 0.0)
assert rates([True, False, False], [False, False, True]) == (0.0, 0.5)
assert rates([True], [True]) == (1.0, None)` },
  ],
  interview: [{ q: "Your judge agrees with you 92% of the time. Is it good?", weak: "Yes, 92% is high.",
    strong: "Depends on the balance. I look at how many real failures it catches and how many good answers it rejects, on examples it was not tuned on. If failures are 8% it might catch none.",
    points: ["TPR and TNR", "class balance", "held-out set"] }],
  apply: [["Banking", "Compliance grading checked by reviewers."], ["Education", "Automated marking audited by teachers."], ["Legal", "Citation judge checked by a lawyer."]],
  cards: [["Why not plain accuracy?", "It hides failure detection when failures are rare."], ["Which examples measure the judge?", "Ones not used to write it."]],
  more: "Evals for AI Engineers: validating judges.",
});
