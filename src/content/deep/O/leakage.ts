import { d, r } from '../../schema';
export default d({
  teach: "Leakage is information in training that will not be available, or will not be the same, when the model is used. It makes a weak model look excellent.\n\n### Common forms\n- **Target leakage**: a feature is a result of the outcome. \"Number of collection calls\" predicting default.\n- **Time leakage**: a value recorded after the prediction moment, or a total over the whole month used on day 5.\n- **Preprocessing leakage**: scaling, imputing, selecting features or oversampling before splitting.\n- **Group leakage**: the same person, device or near-duplicate image in train and test.\n- **Join leakage**: a table that was updated later overwrites what was true at the time.\n\n### How to notice it\nA score too good to be true; one feature far more important than the rest; a large fall from validation to production; a feature that is empty for the newest rows.\n\n### How to prevent it\nFor every feature ask: **when is this value known?** Build training rows as of a prediction date, using only records stamped before it. Split first, then fit every transformation inside the training part. Keep a final period that nothing has touched.\n\n### When it is subtle\nAn identifier that increases over time can carry the date. A missing value may itself mean the case was closed. Data collected differently for the two classes, such as two scanners, lets a model learn the source.\n\n### Common mistakes\n- Trusting a high score and shipping.\n- Selecting features on the full data.\n- Using the latest customer record for past events.\n- Removing a leaky feature but keeping others derived from it.",
  example: { kind: "python", packages: ["numpy"],
      code: r`import numpy as np
rng = np.random.default_rng(0)
X = rng.normal(size=(60, 2000))
y = rng.integers(0, 2, 60)
def pick(rows):
    diff = X[rows][y[rows] == 1].mean(0) - X[rows][y[rows] == 0].mean(0)
    return np.argsort(-np.abs(diff))[:10], np.sign(diff)
def score(cols, sign, rows):
    z = (X[rows][:, cols] * sign[cols]).sum(1)
    return round(float(((z > 0) == y[rows]).mean()), 2)
train, test = np.arange(40), np.arange(40, 60)
print('features chosen on all rows:', score(*pick(np.arange(60)), test))
print('features chosen on train only:', score(*pick(train), test))`,
      output: "features chosen on all rows: 0.9\nfeatures chosen on train only: 0.6",
      steps: ["Everything here is random noise, so nothing can be predicted.", "Choosing the ten best columns using all rows lets the test rows influence the choice.", "That score looks like real skill.", "Choosing on the training rows only gives a score near chance."] },
  practice: [
    { kind: "choice", prompt: "Predicting whether a loan will default, at the time of application. Which feature leaks?",
      options: ["The number of reminder letters sent on the loan", "The applicant’s income stated on the application", "The number of earlier loans at the application date", "The loan amount that the applicant asked for"],
      answer: [0], why: "Reminders exist only because payments were missed later." },
    { kind: "python", prompt: "Write `as_of(records, day)`: from `(day, value)` records in any order, return the latest value known on or before `day`, or None.",
      starter: r`def as_of(records, day):
    return records[-1][1] if records else None`,
      solution: r`def as_of(records, day):
    known = [r for r in records if r[0] <= day]
    return max(known)[1] if known else None`,
      tests: r`r = [(5, 'b'), (1, 'a'), (9, 'c')]
assert as_of(r, 6) == 'b'
assert as_of(r, 0) is None
assert as_of(r, 9) == 'c'` },
    { kind: "python", prompt: "This fills gaps with the mean of **all** values before splitting. Return the two filled lists using the training mean only.", bug: true,
      starter: r`def fill(train, test):
    seen = [v for v in train + test if v is not None]
    m = sum(seen) / len(seen)
    return [m if v is None else v for v in train], [m if v is None else v for v in test]`,
      solution: r`def fill(train, test):
    seen = [v for v in train if v is not None]
    m = sum(seen) / len(seen)
    return [m if v is None else v for v in train], [m if v is None else v for v in test]`,
      tests: r`assert fill([2, None, 4], [None, 90]) == ([2, 3, 4], [3, 90])` },
  ],
  held: { kind: "python", prompt: "Write `leaky(features, known_at, predict_at)`: the sorted names of features whose value is only known after the prediction time.",
      starter: r`def leaky(features, known_at, predict_at):
    return []`,
      solution: r`def leaky(features, known_at, predict_at):
    return sorted(f for f in features if known_at[f] > predict_at)`,
      tests: r`k = {'age': 0, 'calls': 30, 'amount': 0, 'closed': 5}
assert leaky(['age', 'calls', 'amount', 'closed'], k, 0) == ['calls', 'closed']
assert leaky(['age'], k, 0) == []` },
  interview: [
    { q: "How do you find leakage in a model that already exists?",
      weak: "Retrain it and see.",
      strong: "Rank feature importance and question the top ones, check when each is recorded, score on a strictly later period, look for duplicates across the split and refit all preprocessing inside folds.",
      points: ["question top features", "timing of each value", "later holdout"],
      followups: [["One feature gives most of the score.", "Trace how and when it is filled; often it is written after the outcome."], ["Is all high importance suspicious?", "No, but it must be explainable by something known at prediction time."], ["How do feature stores help?", "They join values as of the event time, the same way for training and serving."]] },
    { q: "Why does oversampling before splitting leak?",
      weak: "It changes the ratio.",
      strong: "Copies or synthetic neighbours of test rows end up in training, so the model has seen near-answers.",
      points: ["copies across split", "resample inside train"] },
  ],
  checked: {"source": "Designing Machine Learning Systems (Huyen), chapter 5, Feature Engineering: data leakage", "date": "24 December 2026"},
});
