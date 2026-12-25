import { d, r } from '../../schema';
export default d({
  teach: "A judge is a classifier, and you would not ship a classifier without measuring it.\n\n### Label first\nA person who knows the domain labels a set of real outputs pass or fail. You need enough of **both**, since a judge cannot be measured on failures you never gave it.\n\n### Split\nUse a few examples in the prompt (training), a development set while you improve the wording, and a test set that you use **once** at the end.\n\n### The two rates\n- **True positive rate**: of the outputs people passed, how many the judge passed.\n- **True negative rate**: of the outputs people failed, how many the judge failed.\nReport both. Plain agreement misleads when most outputs pass: a judge that passes everything agrees 90% of the time and catches nothing.\n\n### Improving\nRead the disagreements. A wrong pass usually needs a clearer failure definition or an example of that kind. Sometimes the person was wrong, or two people disagree, which means the criterion itself is unclear.\n\n### Correcting the pass rate\nWith an imperfect judge, the observed pass rate is biased. If it has true positive rate t and true negative rate f, an estimate of the real rate is `(observed + f - 1) / (t + f - 1)`, clipped to 0 to 1. It is unreliable when t plus f is near 1.\n\n### Stays true only for a while\nMeasure again when the judge prompt, the judge model or the kind of input changes, and check a sample of new verdicts regularly.\n\n### Common mistakes\nTuning and measuring on the same examples, reporting accuracy alone, and ten labelled cases.",
  example: { kind: "python",
      code: r`human = [True] * 90 + [False] * 10
judge = [True] * 100
agree = sum(h == j for h, j in zip(human, judge)) / 100
tpr = sum(j for h, j in zip(human, judge) if h) / 90
tnr = sum(not j for h, j in zip(human, judge) if not h) / 10
print('agreement', agree, 'TPR', tpr, 'TNR', tnr)
observed, t, f = 0.80, 0.95, 0.85
print('estimated real pass rate', round((observed + f - 1) / (t + f - 1), 3))`,
      output: "agreement 0.9 TPR 1.0 TNR 0.0\nestimated real pass rate 0.813",
      steps: ["This judge passes everything and agrees with people 90% of the time.", "Its true negative rate is zero: it never catches a failure.", "The last line corrects an observed pass rate using measured error rates.", "With t = 0.95 and f = 0.85, an observed 80% means about 81% real."] },
  practice: [
    { kind: "choice", prompt: "A judge has TPR 0.98 and TNR 0.30. What does that mean?",
      options: ["It rarely rejects good answers but lets most bad ones through", "It rejects almost everything", "It gets 98% of all answers right, so it is accurate enough", "It is ready to ship"],
      answer: [0], why: "Only 30% of real failures are caught." },
    { kind: "python", prompt: "Write `corrected(observed, tpr, tnr)`: the estimated true pass rate, clipped to 0..1, or `None` if `tpr + tnr - 1` is not above 0.",
      starter: r`def corrected(observed, tpr, tnr):
    return observed`,
      solution: r`def corrected(observed, tpr, tnr):
    d = tpr + tnr - 1
    if d <= 0:
        return None
    return min(1.0, max(0.0, (observed + tnr - 1) / d))`,
      tests: r`assert abs(corrected(0.8, 1, 1) - 0.8) < 1e-12
assert abs(corrected(0.5, 0.9, 0.8) - 3 / 7) < 1e-12
assert corrected(0.05, 0.9, 0.8) == 0.0
assert corrected(0.5, 0.5, 0.5) is None` },
    { kind: "python", prompt: "`split(labelled)` should give each part both passes and fails: it cuts the list, which is sorted by label. Return `(dev, test)` by alternating within each label. Each item is `(id, passed)`.", bug: true,
      starter: r`def split(labelled):
    half = len(labelled) // 2
    return labelled[:half], labelled[half:]`,
      solution: r`def split(labelled):
    dev, test = [], []
    for label in (True, False):
        group = [x for x in labelled if x[1] is label]
        dev += group[::2]
        test += group[1::2]
    return dev, test`,
      tests: r`data = [(i, i < 6) for i in range(10)]
dev, test = split(data)
for part in (dev, test):
    assert {l for _, l in part} == {True, False}
assert sorted(dev + test) == data
assert not set(dev) & set(test)` },
  ],
  held: { kind: "python", prompt: "Write `disagreements(ids, human, judge)` returning `{\"missed\": [...], \"false_alarm\": [...]}`: missed are human fails the judge passed.",
      starter: r`def disagreements(ids, human, judge):
    return {'missed': [], 'false_alarm': []}`,
      solution: r`def disagreements(ids, human, judge):
    rows = list(zip(ids, human, judge))
    return {'missed': [i for i, h, j in rows if not h and j],
            'false_alarm': [i for i, h, j in rows if h and not j]}`,
      tests: r`r = disagreements([1, 2, 3, 4], [False, True, True, False], [True, False, True, False])
assert r == {'missed': [1], 'false_alarm': [2]}` },
  interview: [
    { q: "Your judge agrees with you 92% of the time. Is it good?",
      weak: "Yes, 92% is high.",
      strong: "It depends on the base rate. If 92% of outputs pass, a judge that always says pass gets that. I look at true positive and true negative rates separately on a held-out set with enough failures.",
      points: ["base rate", "TPR and TNR", "held-out"],
      followups: [["How many labels do you need?", "Enough failures for the rate to be stable, often around a hundred cases with both classes; small sets give wide intervals."], ["TNR is low. What do you change?", "Read the missed failures and add the rule or example they need, or narrow the criterion."], ["Two experts disagree on labels.", "Discuss, sharpen the definition and relabel before judging the judge."]] },
    { q: "Why keep a test set separate from development?",
      weak: "To save money.",
      strong: "Every change made after seeing an example fits the judge to it, so only unseen cases show how it will do on new outputs.",
      points: ["overfitting", "unbiased estimate"] },
  ],
  checked: {"source": "Evals for AI Engineers, chapter 5, Implementing Automated Evaluators", "date": "24 December 2026"},
});
