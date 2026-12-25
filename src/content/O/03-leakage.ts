import { c, r } from '../schema';
export default c({
  title: "Leakage",
  depth: "working",
  understand: {
    what: "Information reaching training that will not be available, or should not be, at prediction time.",
    why: "It produces excellent offline scores and useless models.",
    how: "For each feature ask when it is known. Fit scalers, imputers and encoders on training folds only. Be suspicious of a feature that explains almost everything.",
    when: "Every model, especially when results look too good.",
    alternatives: "Point-in-time joins and pipelines prevent most of it.",
    misleads: "Selecting features on the whole dataset leaks even though no single column looks wrong.",
    code: r`# wrong: scaler sees the test rows
X = StandardScaler().fit_transform(X)
# right
make_pipeline(StandardScaler(), LogisticRegression())`,
  },
  practice: [
    { kind: "choice", prompt: "Predicting at sign-up whether a user will become a paying customer. Which features leak?", options: ["Number of invoices issued to the user", "Days until first payment", "The channel through which the user signed up", "Device used to sign up"], answer: [0, 1], why: "Invoices and payments only exist after the outcome begins." },
    { kind: "python", packages: ["scikit-learn", "numpy"], prompt: "Pure noise should score about 0.5. Write `honest_score(X, y)` that selects the 20 best features **inside** each fold and returns mean 5-fold accuracy of logistic regression.",
      starter: r`from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
def honest_score(X, y):
    X = SelectKBest(f_classif, k=20).fit_transform(X, y)
    return cross_val_score(LogisticRegression(), X, y, cv=5).mean()`,
      solution: r`from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
def honest_score(X, y):
    model = make_pipeline(SelectKBest(f_classif, k=20), LogisticRegression())
    return cross_val_score(model, X, y, cv=5).mean()`,
      tests: r`import numpy as np
g = np.random.default_rng(0)
X = g.standard_normal((100, 2000)); y = np.array([0, 1] * 50)
assert honest_score(X, y) < 0.68` },
  ],
  interview: [{ q: "Your model has 0.99 AUC. What do you think?", weak: "Great, deploy it.",
    strong: "Probably leakage. I check the top features for anything recorded after the outcome, look for duplicates across splits, confirm preprocessing is fitted on training only, and test on a later period.",
    points: ["suspect leakage", "feature timing", "time-based check"] }],
  apply: [["Healthcare", "A treatment code that implies the diagnosis."], ["Cybersecurity", "A flag set by the analyst after review."], ["Recruiting", "Interview notes used to predict shortlisting."]],
  cards: [["Where should a scaler be fitted?", "On training data only, inside each fold."], ["First question for any feature?", "Is it known at prediction time?"]],
  more: "scikit-learn: Common pitfalls.",
});
