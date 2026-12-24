import { d, r } from '../../schema';
export default d({
  teach: "A validation score answers \"how well will this work on data it has not seen?\". The split must copy how the model will meet new data.\n\n### Three parts\nFit on **train**, choose on **validation**, report on **test** once. If you tune after seeing the test score, it is no longer a test.\n\n### Cross-validation\nCut the data into k folds. Train on k minus 1, score the other, rotate. You get an average and a spread, which shows whether a difference between two models is real.\n\n### Match the split to the data\n- **Stratified**: keeps the class share in each fold.\n- **Group**: all rows of one customer or patient stay together.\n- **Time**: train on the past, score on a later period, with a gap if labels take time to arrive.\n\n### Nested choices\nIf you use cross-validation to pick settings and then report that same score, it is optimistic. Hold out a separate test set, or nest one loop inside another.\n\n### Inside the folds\nScaling, imputing, encoding with the target and selecting features must all be fitted on the training folds only. A pipeline does this for you.\n\n### Reading the result\nA large spread between folds means the data is small or uneven; report the range. A score far above what the business expects is a reason to look for leakage.\n\n### Common mistakes\n- Random folds on time series.\n- Splitting rows when the unit is a person.\n- Oversampling before splitting, so copies sit on both sides.\n- Comparing two models on different folds.",
  example: { kind: "python",
      code: r`rows = list(range(10))
k = 5
for i in range(k):
    test = [r for r in rows if r % k == i]
    train = [r for r in rows if r % k != i]
    print(f'fold {i}: test {test} train size {len(train)}')
scores = [0.71, 0.78, 0.69, 0.82, 0.75]
print('mean', round(sum(scores) / 5, 3), 'range', min(scores), '-', max(scores))`,
      output: "fold 0: test [0, 5] train size 8\nfold 1: test [1, 6] train size 8\nfold 2: test [2, 7] train size 8\nfold 3: test [3, 8] train size 8\nfold 4: test [4, 9] train size 8\nmean 0.75 range 0.69 - 0.82",
      steps: ["Every row is tested exactly once.", "Each model trains on the other four fifths.", "The five scores differ, although the model and data source are the same.", "Report the average with the range, not a single lucky split."] },
  practice: [
    { kind: "choice", prompt: "A dataset has many scans per patient. Which split is right?",
      options: ["Group folds, so each patient is wholly in one fold", "Random folds, so every fold has a similar number of scans", "Stratified folds on the hospital that made each scan", "One random split with a fixed seed for repeatability"],
      answer: [0], why: "Otherwise the model can recognise the patient." },
    { kind: "python", prompt: "Write `stratified_folds(y, k)`: a fold number for each row so each class is dealt round the folds in order of appearance.",
      starter: r`def stratified_folds(y, k):
    return [i % k for i in range(len(y))]`,
      solution: r`def stratified_folds(y, k):
    seen = {}
    out = []
    for label in y:
        out.append(seen.get(label, 0) % k)
        seen[label] = seen.get(label, 0) + 1
    return out`,
      tests: r`assert stratified_folds([1, 0, 0, 1, 0, 0], 2) == [0, 0, 1, 1, 0, 1]
assert stratified_folds([], 3) == []` },
    { kind: "python", prompt: "These time folds let the model train on the future. Return for each test period only earlier periods as training.", bug: true,
      starter: r`def time_folds(periods):
    return [([p for p in periods if p != t], t) for t in periods[1:]]`,
      solution: r`def time_folds(periods):
    return [([p for p in periods if p < t], t) for t in periods[1:]]`,
      tests: r`assert time_folds([1, 2, 3]) == [([1], 2), ([1, 2], 3)]` },
  ],
  held: { kind: "python", prompt: "Write `group_folds(groups, k)`: assign each distinct group, in first-seen order, to folds 0..k-1 in turn and return the fold of every row.",
      starter: r`def group_folds(groups, k):
    return [i % k for i in range(len(groups))]`,
      solution: r`def group_folds(groups, k):
    fold = {}
    for g in groups:
        fold.setdefault(g, len(fold) % k)
    return [fold[g] for g in groups]`,
      tests: r`assert group_folds(['a', 'b', 'a', 'c', 'b'], 2) == [0, 1, 0, 0, 1]
assert group_folds(['x', 'x'], 3) == [0, 0]` },
  interview: [
    { q: "Your cross-validation score is 0.85 but production gives 0.65. What do you suspect?",
      weak: "The model needs retraining.",
      strong: "Leakage or a split unlike production: future information, the same entity on both sides, preprocessing fitted on everything, or the population having shifted. I rebuild the split to copy deployment and compare feature distributions.",
      points: ["leakage", "split mismatch", "shift"],
      followups: [["How would you test for leakage?", "Remove the strongest features one at a time, check when each value becomes known, and score on a later period."], ["Production labels arrive after 60 days.", "Leave a gap between training and validation and monitor proxies meanwhile."], ["Is nested cross-validation always needed?", "No: with plenty of data a separate untouched test set is enough."]] },
    { q: "How many folds?",
      weak: "Always 10.",
      strong: "Five or ten usually: more folds use more data per model but cost more. With groups or time the structure decides.",
      points: ["cost versus data", "structure decides"] },
  ],
  checked: {"source": "Hands-On Machine Learning with Scikit-Learn and PyTorch, chapter 2, End-to-End Machine Learning Project", "date": "24 December 2026"},
});
