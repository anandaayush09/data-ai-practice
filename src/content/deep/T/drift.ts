import { d, r } from '../../schema';
export default d({
  teach: "A model learns from the past. When the world changes, its quality can fall without any error appearing. That change is called **drift**, or distribution shift.\n\n### Kinds\n- **Covariate shift:** the inputs change, such as more customers from a new city, while the relation to the outcome stays.\n- **Label shift:** the share of outcomes changes, such as more fraud overall.\n- **Concept drift:** the relation itself changes: the same inputs now lead to a different outcome.\n\n### Detecting it\nThe best signal is **quality against real outcomes**. Outcomes often arrive late, so also watch inputs and predictions: missing values, ranges, new categories, and distribution distances such as the population stability index.\n\n### First suspect the pipeline\nMany alerts come from a broken source: a changed unit, a renamed column or a delayed job. Check the data before blaming the world.\n\n### Responding\nConfirm it, find which features and segments moved, and measure the effect on the outcome. Then fix the data, adjust a threshold, retrain on recent data or fall back to a simpler rule. Retraining on bad data makes things worse.\n\n### Planning\nSet the alert levels, the owner and the retraining rule before launch. Keep the features used at prediction time, so training matches what the model really saw.\n\n### Feedback loops\nA model can change the data it later learns from. If it only shows popular items, only those gather clicks. Keep a small random sample so you can still see what it would otherwise miss.\n\n### Common mistakes\n- Retraining automatically on every alert.\n- Watching only server metrics.\n- Alerting on hundreds of features until no one looks.\n- No record of predictions to compare with outcomes.",
  example: { kind: "python",
      code: r`train = {'rows': 1000, 'missing_income': 0.02, 'mean_amount': 520, 'cities': {'pune', 'delhi'}}
today = {'rows': 980, 'missing_income': 0.31, 'mean_amount': 52000, 'cities': {'pune', 'delhi', 'surat'}}
print('missing income :', train['missing_income'], '->', today['missing_income'])
print('mean amount    :', train['mean_amount'], '->', today['mean_amount'])
print('new cities     :', sorted(today['cities'] - train['cities']))
print('amount ratio   :', today['mean_amount'] / train['mean_amount'])`,
      output: "missing income : 0.02 -> 0.31\nmean amount    : 520 -> 52000\nnew cities     : ['surat']\namount ratio   : 100.0",
      steps: ["Today's inputs are compared with the training data.", "A jump in missing values points to a data problem.", "An amount exactly 100 times bigger suggests paise sent as rupees.", "A new city may be real change; check before retraining."] },
  practice: [
    { kind: "choice", prompt: "Fraudsters change their method, so the same transaction pattern now means something else. Which is it?",
      options: ["Concept drift, because the link from the inputs to the outcome moved", "Covariate shift, because only the mix of inputs is different from before", "Label shift, because only the overall share of fraud cases has changed", "A pipeline bug, because one of the columns has arrived in a new unit"],
      answer: [0], why: "The meaning of the inputs changed." },
    { kind: "python", prompt: "Write `checks(train_cats, rows)`: `rows` are values (or `None`). Return `(missing_share, sorted_new_values)`, share rounded to 2.",
      starter: r`def checks(train_cats, rows):
    return 0.0, []`,
      solution: r`def checks(train_cats, rows):
    missing = sum(r is None for r in rows) / len(rows) if rows else 0.0
    new = sorted({r for r in rows if r is not None} - set(train_cats))
    return round(missing, 2), new`,
      tests: r`assert checks({'a', 'b'}, ['a', None, 'c', 'd', 'c', None]) == (0.33, ['c', 'd'])
assert checks({'a'}, []) == (0.0, [])` },
    { kind: "python", prompt: "This job retrains whenever inputs move, even when the data is broken. Fix `action`: return `\"fix data\"` first, `\"retrain\"` only if quality fell, else `\"watch\"`.", bug: true,
      starter: r`def action(data_ok, psi, quality_drop):
    return 'retrain' if psi > 0.2 else 'watch'`,
      solution: r`def action(data_ok, psi, quality_drop):
    if not data_ok:
        return 'fix data'
    return 'retrain' if quality_drop > 0.02 else 'watch'`,
      tests: r`assert action(False, 0.9, 0.3) == 'fix data'
assert action(True, 0.5, 0.0) == 'watch'
assert action(True, 0.05, 0.1) == 'retrain'` },
  ],
  held: { kind: "python", prompt: "Write `weekly(preds, outcomes)`: `preds` maps id to `(week, predicted)` and `outcomes` maps id to actual. Return accuracy per week for ids with a known outcome.",
      starter: r`def weekly(preds, outcomes):
    return {}`,
      solution: r`def weekly(preds, outcomes):
    hit, n = {}, {}
    for i, (week, p) in preds.items():
        if i in outcomes:
            n[week] = n.get(week, 0) + 1
            hit[week] = hit.get(week, 0) + (p == outcomes[i])
    return {w: hit[w] / n[w] for w in n}`,
      tests: r`p = {1: (1, 1), 2: (1, 0), 3: (2, 1), 4: (2, 1)}
assert weekly(p, {1: 1, 2: 1, 3: 1}) == {1: 0.5, 2: 1.0}` },
  interview: [
    { q: "Your model raises a drift alert. What do you do?",
      weak: "Retrain it straight away.",
      strong: "Check the pipeline first, then see which features and segments moved and whether outcome quality fell. Act on the cause: fix data, change a threshold, retrain on validated recent data or fall back.",
      points: ["check data first", "measure effect on quality", "act on cause"],
      followups: [["Outcomes take three months to arrive.", "Use early proxies and input and score monitoring, and sample cases for manual labels."], ["Retraining made it worse.", "Roll back to the previous version and check the new data and labels for faults or feedback effects."], ["How do you stop alert fatigue?", "Alert on important features and on quality, set levels from normal variation and give each alert an owner."]] },
    { q: "Covariate shift against concept drift?",
      weak: "They are two names for one thing.",
      strong: "Covariate shift changes the inputs but not how they relate to the outcome; concept drift changes that relationship, so old labels mislead.",
      points: ["inputs change", "relationship changes"] },
  ],
  checked: {"source": "Designing Machine Learning Systems (Huyen), chapter 8, Data Distribution Shifts and Monitoring", "date": "24 December 2026"},
});
