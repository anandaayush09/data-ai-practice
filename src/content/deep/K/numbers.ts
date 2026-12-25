import { d, r } from '../../schema';
export default d({
  teach: "One number you cannot explain can make an interviewer doubt everything else. Every figure on your resume needs evidence behind it that you can say aloud.\n\n### Six things to know about each number\n1. **Definition.** What exactly was counted, and what was the unit?\n2. **Baseline.** Compared with what: the old process, a simple rule, chance?\n3. **Data.** Which sample, how large, from what period?\n4. **Method.** How it was measured, and by whom.\n5. **Uncertainty.** Would a different week or sample change it much?\n6. **Limit.** What the number does not show.\n\n### Percent and percentage points\nFrom 40 percent to 50 percent is a rise of 10 percentage points and a relative rise of 25 percent. Say which you mean. Large relative gains from tiny bases, such as 2 cases to 6, sound impressive and collapse at once.\n\n### Accuracy needs a baseline\nIf 95 percent of cases are negative, saying \"negative\" every time scores 95 percent. A score means something only beside a simple alternative on the same data.\n\n### Estimates are allowed\n\"About 6 hours a week, estimated from 3 minutes a case and 120 cases\" is honest and checkable. Show the working. Presenting an estimate as a measurement is not.\n\n### If you have no number\nUse a concrete change instead: a report that took a day now runs on demand. Then say how you would measure the effect.\n\n### Before an interview\nRebuild each figure from your notes or code. If you cannot, soften the claim or remove it. A smaller claim you can defend is worth more than a large one you cannot.",
  example: { kind: "python",
      code: r`old_minutes, new_minutes = 12, 3
cases_per_week = 120
saved_hours = (old_minutes - new_minutes) * cases_per_week / 60
print('hours saved per week:', saved_hours)
print('time per case down by', round(100 * (old_minutes - new_minutes) / old_minutes), 'percent')

before, after = 0.40, 0.50
print('points:', round(100 * (after - before)), '| relative:', round(100 * (after - before) / before), 'percent')

actual = [1] * 5 + [0] * 95
always_no = [0] * 100
print('accuracy of always saying no:', sum(a == p for a, p in zip(actual, always_no)) / len(actual))`,
      output: "hours saved per week: 18.0\ntime per case down by 75 percent\npoints: 10 | relative: 25 percent\naccuracy of always saying no: 0.95",
      steps: ["The saved hours come from two times and a volume, each of which you can be asked about.", "The same change from 40 to 50 percent is 10 points or 25 percent relative.", "Saying \"no\" every time scores 0.95 on this data, so accuracy alone would flatter a useless model."] },
  practice: [
    { kind: "python", prompt: "Write `change(before, after)` returning a tuple: the difference in percentage points and the relative change in percent, both rounded to 1 decimal. Inputs are fractions such as 0.4.",
      starter: r`def change(before, after):
    return (after - before, 0.0)`,
      solution: r`def change(before, after):
    return (round(100 * (after - before), 1), round(100 * (after - before) / before, 1))`,
      tests: r`assert change(0.4, 0.5) == (10.0, 25.0), change(0.4, 0.5)
assert change(0.02, 0.06) == (4.0, 200.0), change(0.02, 0.06)` },
    { kind: "case", prompt: "Take one number from your resume and defend it.", steps: [{"ask": "What exactly does it measure?", "model": "The unit and the rule for counting, in one sentence."}, {"ask": "Against what?", "model": "The old process or a simple baseline, measured the same way."}, {"ask": "On what data?", "model": "Sample size, period and how the cases were chosen."}, {"ask": "What does it not show?", "model": "For example, that it was measured offline, on a small sample, or by you."}] },
    { kind: "choice", prompt: "Find the flaw in this claim.", code: r`"My model reaches 98 percent accuracy, measured on the same
2,000 records I trained it on."`,
      options: ["It was scored on the data used to build it, so it says little about new cases", "The data it was measured on is called a test set rather than a validation set", "It reports a percentage", "It names the model"],
      answer: [0], why: "Performance on training data is not evidence of performance in use." },
  ],
  held: { kind: "choice", prompt: "A fraud model is 99 percent accurate, and 1 percent of transactions are fraud. What can you conclude?",
      options: ["Nothing yet: flagging none would score the same", "It catches 99 of every 100 frauds, which is strong for so rare an event", "It is wrong on only 1 transaction in 100, so it is ready to use", "It raises false alarms on 1 percent of the honest transactions"],
      answer: [0], why: "With so rare a class, accuracy can be matched by doing nothing. Recall and precision are needed." },
  interview: [
    { q: "You say you improved efficiency by 40 percent. How did you measure it?",
      weak: "It was roughly what the team felt.",
      strong: "I timed 20 cases before and after with the same people: the median fell from 10 minutes to 6. It was a small sample over one week, so I treat it as indicative.",
      points: ["definition and baseline", "sample", "limit"],
      followups: [["Who chose the 20 cases?", "Say how they were picked and whether that could favour your result."], ["Did quality change?", "State the quality check, or say you did not measure it and how you would."], ["Would it hold next month?", "Say what could change it and how you would monitor it."]] },
    { q: "What if your number is only an estimate?",
      weak: "I would still state it confidently.",
      strong: "I say it is an estimate, give the assumptions and the arithmetic, and say what measurement would confirm it.",
      points: ["labelled", "working shown"] },
  ],
  checked: {"source": "Chip Huyen, Designing Machine Learning Systems: baselines for evaluation", "date": "24 December 2026"},
});
