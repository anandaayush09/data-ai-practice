import { d, r } from '../../schema';
export default d({
  teach: "A pipeline joins preprocessing and the model into one object with `fit` and `predict`. It is the simplest guard against leakage and against training and serving drifting apart.\n\n### What goes in\nImputation, scaling, encoding and the estimator, in order. `ColumnTransformer` sends numeric and text columns down different paths.\n\n### Fit and transform\n`fit` learns from data: means, category lists, weights. `transform` applies what was learnt. On new data you only transform and predict. A pipeline calls these correctly inside every cross-validation fold.\n\n### Tuning\nSettings of any step can be searched together, using names like `model__C` or `prep__num__impute__strategy`, so choices about preprocessing are validated too.\n\n### Unknown values\nNew categories will appear in production. Use `handle_unknown=\"ignore\"` for one-hot encoding, or an explicit \"other\". Decide what happens with a missing column: fail loudly rather than guess.\n\n### Saving\nSave the whole pipeline as one artefact, together with the library versions, the training data version and the expected columns with their types. Loading it elsewhere needs the same versions.\n\n### Custom steps\nWrap your own logic in a transformer class or `FunctionTransformer`, so it travels with the model instead of living in a notebook cell.\n\nA quick way to show the pipeline is right is a parity test: take a few saved rows, predict with the loaded artefact in the serving environment, and compare with the predictions made at training time. Run it whenever code or library versions change.\n\n### Common mistakes\n- Fitting the scaler before splitting.\n- Doing some cleaning outside the pipeline, which serving then forgets.\n- Depending on column order rather than names.\n- Unpickling a model from a source you do not trust, which can run code.",
  example: { kind: "python",
      code: r`class Impute:
    def fit(self, xs):
        seen = [x for x in xs if x is not None]
        self.fill = sum(seen) / len(seen)
        return self
    def transform(self, xs):
        return [self.fill if x is None else x for x in xs]
class Scale:
    def fit(self, xs):
        self.low, self.span = min(xs), (max(xs) - min(xs)) or 1
        return self
    def transform(self, xs):
        return [round((x - self.low) / self.span, 2) for x in xs]
steps = [Impute(), Scale()]
train = [10, None, 30, 20]
for s in steps:
    train = s.fit(train).transform(train)
print('train', train, 'learnt', steps[0].fill, steps[1].low, steps[1].span)
new = [None, 50]
for s in steps:
    new = s.transform(new)
print('new  ', new)`,
      output: "train [0.0, 0.5, 1.0, 0.5] learnt 20.0 10 20\nnew   [0.5, 2.0]",
      steps: ["Each step learns something from the training data and then changes it.", "The mean and the range are stored.", "New data is only transformed, with the stored values.", "A new value above the training range scales above 1, which is correct."] },
  practice: [
    { kind: "choice", prompt: "Why put the scaler inside the pipeline rather than scaling the data first?",
      options: ["So each fold scales using only its own training rows", "So the model trains faster on the scaled columns", "So the scaler can be left out when making predictions", "So the columns keep their original units afterwards"],
      answer: [0], why: "Statistics from validation rows must not reach the model." },
    { kind: "python", prompt: "Write a class `Encoder` with `fit(values)` and `transform(values)`: one-hot lists over the sorted training categories; an unseen value gives all zeros.",
      starter: r`class Encoder:
    def fit(self, values):
        return self
    def transform(self, values):
        return []`,
      solution: r`class Encoder:
    def fit(self, values):
        self.cats = sorted(set(values))
        return self
    def transform(self, values):
        return [[int(v == c) for c in self.cats] for v in values]`,
      tests: r`e = Encoder().fit(['b', 'a', 'b'])
assert e.transform(['a', 'b', 'z']) == [[1, 0], [0, 1], [0, 0]]` },
    { kind: "python", prompt: "This pipeline refits each step when predicting, so new data is scaled by itself. Fix `predict`.", bug: true,
      starter: r`class Center:
    def fit(self, xs):
        self.mean = sum(xs) / len(xs)
        return self
    def transform(self, xs):
        return [x - self.mean for x in xs]

def predict(step, xs):
    return step.fit(xs).transform(xs)`,
      solution: r`class Center:
    def fit(self, xs):
        self.mean = sum(xs) / len(xs)
        return self
    def transform(self, xs):
        return [x - self.mean for x in xs]

def predict(step, xs):
    return step.transform(xs)`,
      tests: r`s = Center().fit([10, 20])
assert predict(s, [30]) == [15]
assert s.mean == 15` },
  ],
  held: { kind: "python", prompt: "Write `run(steps, rows)`: apply each function in `steps` in order to the list `rows`.",
      starter: r`def run(steps, rows):
    return rows`,
      solution: r`def run(steps, rows):
    for step in steps:
        rows = step(rows)
    return rows`,
      tests: r`assert run([lambda r: [x * 2 for x in r], sum], [1, 2]) == 6
assert run([], [1]) == [1]` },
  interview: [
    { q: "How do you make sure training and serving do the same preprocessing?",
      weak: "Copy the code into the API.",
      strong: "Put every step in one pipeline or shared library, save it as one versioned artefact with its input schema, and test that a sample gives identical predictions in both places.",
      points: ["single artefact", "versioned", "parity test"],
      followups: [["Some features come from a database at serving time.", "Define them once, ideally in a feature store, with as-of logic for training."], ["A library upgrade changes results.", "Pin versions with the artefact and rerun the parity test before upgrading."], ["A new category appears.", "Encode as unknown and monitor how often it happens."]] },
    { q: "What is the difference between fit and transform?",
      weak: "They are the same.",
      strong: "fit learns parameters from data; transform applies them. Test and live data are only transformed.",
      points: ["learn versus apply", "only transform new data"] },
  ],
  checked: {"source": "Hands-On Machine Learning with Scikit-Learn and PyTorch, chapter 2, End-to-End Machine Learning Project: transformation pipelines", "date": "24 December 2026"},
});
