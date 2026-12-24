import { d, r } from '../../schema';
export default d({
  teach: "How you split data decides whether your score means anything.\n\n### The roles\n**Train** fits the model. **Validation** chooses between options. **Test** is used once, at the end, to estimate performance. Every choice made by looking at the test set makes its score optimistic.\n\n### Random split\nShuffle with a fixed seed and cut. Fine when rows are independent and the future looks like the past.\n\n### Stratify\nWith a rare class, keep its share the same in each part.\n\n### Group split\nIf one customer, patient or document has several rows, keep them all on one side. Otherwise the model recognises the individual and the score is inflated.\n\n### Time split\nFor forecasting, train on the past and test on the future. A random split lets the model see tomorrow.\n\n### Cross-validation\nSplit into k folds, train on k minus 1 and score on the remaining one, rotating. It uses data better and shows the spread. Use group or time-aware versions when needed.\n\n### Fit preprocessing inside\nScaling, imputing and feature selection learn from data. Learn them on the training part only, then apply to the others. Doing it before splitting is leakage.\n\n### Duplicates\nRemove or group exact and near duplicates before splitting.\n\n### Sizes\nLarge data needs only a small share for testing; what matters is enough positives to measure the metric.\n\n### In the interview\nRestate the problem and ask about empty input, duplicates, negative values and size. Say the simple solution and its cost first, then improve it. Walk a small example by hand before writing, and again after. State time and space at the end.",
  example: { kind: "python",
      code: r`rows = [('asha', 1), ('asha', 2), ('asha', 3), ('bo', 4), ('bo', 5), ('chi', 6), ('dev', 7), ('dev', 8)]
import random
r = random.Random(1)
shuffled = rows[:]
r.shuffle(shuffled)
train, test = shuffled[:6], shuffled[6:]
print('row split, people in both:', sorted({u for u, _ in train} & {u for u, _ in test}))
people = sorted({u for u, _ in rows})
r.shuffle(people)
held = set(people[:1])
train = [x for x in rows if x[0] not in held]
test = [x for x in rows if x[0] in held]
print('group split, held out:', sorted(held), 'overlap:', sorted({u for u, _ in train} & {u for u, _ in test}))
print(len(train), len(test))`,
      output: "row split, people in both: ['asha', 'bo']\ngroup split, held out: ['asha'] overlap: []\n5 3",
      steps: ["Several rows belong to the same person.", "Splitting rows puts some people on both sides.", "Splitting people keeps each one wholly in train or test.", "The test part then measures performance on unseen people."] },
  practice: [
    { kind: "python", prompt: "Write `time_split(rows, cutoff)`: rows are `(date_string, value)`; train is before the cutoff, test from it.",
      starter: r`def time_split(rows, cutoff):
    half = len(rows) // 2
    return rows[:half], rows[half:]`,
      solution: r`def time_split(rows, cutoff):
    return [r for r in rows if r[0] < cutoff], [r for r in rows if r[0] >= cutoff]`,
      tests: r`rows = [('2026-03-01', 1), ('2026-01-01', 2), ('2026-02-01', 3)]
tr, te = time_split(rows, '2026-02-01')
assert tr == [('2026-01-01', 2)] and len(te) == 2` },
    { kind: "python", prompt: "Write `folds(n, k)`: k lists of test indices covering `0..n-1` once, sizes differing by at most one, in order.",
      starter: r`def folds(n, k):
    return [list(range(n))] * k`,
      solution: r`def folds(n, k):
    size, extra = divmod(n, k)
    out, start = [], 0
    for i in range(k):
        end = start + size + (1 if i < extra else 0)
        out.append(list(range(start, end)))
        start = end
    return out`,
      tests: r`f = folds(10, 3)
assert [len(x) for x in f] == [4, 3, 3]
assert sum(f, []) == list(range(10))
assert folds(4, 4) == [[0], [1], [2], [3]]` },
    { kind: "python", prompt: "`impute(train, test)` fills `None` with the mean of **all** values, leaking test information. Use the mean of the training values only.", bug: true,
      starter: r`def impute(train, test):
    seen = [v for v in train + test if v is not None]
    mean = sum(seen) / len(seen)
    fill = lambda xs: [mean if v is None else v for v in xs]
    return fill(train), fill(test)`,
      solution: r`def impute(train, test):
    seen = [v for v in train if v is not None]
    mean = sum(seen) / len(seen)
    fill = lambda xs: [mean if v is None else v for v in xs]
    return fill(train), fill(test)`,
      tests: r`a, b = impute([1, None, 3], [None, 100])
assert a == [1, 2, 3] and b == [2, 100]` },
  ],
  held: { kind: "python", prompt: "Write `group_split(groups, test_groups)` returning `(train_idx, test_idx)` for a list of group labels.",
      starter: r`def group_split(groups, test_groups):
    return list(range(len(groups))), []`,
      solution: r`def group_split(groups, test_groups):
    test = [i for i, g in enumerate(groups) if g in test_groups]
    train = [i for i, g in enumerate(groups) if g not in test_groups]
    return train, test`,
      tests: r`tr, te = group_split(['a', 'b', 'a', 'c'], {'a'})
assert tr == [1, 3] and te == [0, 2]` },
  interview: [
    { q: "What can go wrong with a random split?",
      weak: "Nothing if the seed is fixed.",
      strong: "It leaks when the same person or document lands on both sides, when the data is a time series, or when duplicates exist, and it can lose a rare class. Then I split by group or time, and stratify.",
      points: ["groups and time", "duplicates", "rare class"],
      followups: [["Why a validation set as well as a test set?", "Choices are made on validation so that the test estimate stays unbiased."], ["Where do you fit the scaler?", "On the training part only, inside each cross-validation fold."], ["Scores are far higher offline than live.", "Look for leakage, a split that does not match use, and changes in the data."]] },
    { q: "What does cross-validation give you?",
      weak: "A better model.",
      strong: "A steadier estimate and its spread, using all data for both fitting and scoring across folds. The final model is then trained on all training data.",
      points: ["estimate and spread", "not a better model by itself"] },
  ],
  checked: {"source": "Hands-On Machine Learning with Scikit-Learn and PyTorch, chapter 2, End-to-End Machine Learning Project", "date": "24 December 2026"},
});
