import { c, r } from '../schema';
export default c({
  title: "Pipelines",
  depth: "working",
  understand: {
    what: "One object that chains preprocessing and the model, fitted and applied together.",
    why: "It prevents leakage and makes production use the same steps as training.",
    how: "Use `ColumnTransformer` for different handling of numbers and categories, then the estimator. Set `handle_unknown='ignore'` for new categories.",
    when: "Any model beyond a quick look.",
    alternatives: "Hand-written preprocessing, which drifts apart between training and serving.",
    misleads: "Steps done in a notebook before the pipeline are invisible to production and to cross-validation.",
    code: r`prep = ColumnTransformer([("num", SimpleImputer(), nums),
    ("cat", OneHotEncoder(handle_unknown="ignore"), cats)])
model = make_pipeline(prep, LogisticRegression())`,
  },
  practice: [
    { kind: "python", packages: ["scikit-learn", "pandas"], prompt: "Write `build()` returning a pipeline for columns `age` (number, may be missing) and `city` (text). It must predict for a city never seen in training.",
      starter: r`from sklearn.linear_model import LogisticRegression
def build():
    return LogisticRegression()`,
      solution: r`from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder
def build():
    prep = ColumnTransformer([("num", SimpleImputer(), ["age"]),
        ("cat", OneHotEncoder(handle_unknown="ignore"), ["city"])])
    return make_pipeline(prep, LogisticRegression())`,
      tests: r`import pandas as pd
X = pd.DataFrame({"age": [20, 30, None, 50], "city": ["a", "b", "a", "b"]})
m = build().fit(X, [0, 1, 0, 1])
assert len(m.predict(pd.DataFrame({"age": [None], "city": ["zzz"]}))) == 1` },
  ],
  interview: [{ q: "Why use a pipeline?", weak: "The code looks neater.",
    strong: "Preprocessing is learned only on training folds, so no leakage, and the exact same transformations ship with the model, so training and serving cannot drift apart.",
    points: ["no leakage", "same steps in serving"] }],
  apply: [["E-commerce", "Scoring with new product categories."], ["Banking", "Imputing income consistently."], ["HR", "Encoding departments."]],
  cards: [["What happens to unseen categories with handle_unknown='ignore'?", "All their one-hot columns are zero."], ["What is training-serving skew?", "Features computed differently in training and production."]],
  more: "scikit-learn: Pipelines and composite estimators.",
});
