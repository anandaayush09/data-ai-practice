import { c, r } from '../schema';
export default c({
  title: "SHAP and explanations",
  depth: "working",
  types: ["risk"],
  understand: {
    what: "SHAP splits one prediction into a contribution from each feature; the contributions plus a base value add up to the model output.",
    why: "Regulators, users and your own debugging need to know why a case scored as it did.",
    how: "For tree models use TreeSHAP; LightGBM returns it with `pred_contrib=True`. Read local values per case and average absolute values for global importance.",
    when: "Explaining decisions and finding leakage.",
    alternatives: "Coefficients of a linear model, permutation importance, partial dependence.",
    misleads: "It explains the model, not the world. Correlated features share credit in ways that look odd. Values are in the model's output units, often log-odds.",
    code: r`contrib = model.predict(X, pred_contrib=True)  # last column is the base value`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "For a linear model with independent features, a feature's SHAP value is `w * (x - mean(x))`. Write `linear_shap(X, w, b, row)` returning `(base, values)` so that `base + values.sum()` equals the prediction.",
      starter: r`import numpy as np
def linear_shap(X, w, b, row):
    return b, X[row] * w`,
      solution: r`import numpy as np
def linear_shap(X, w, b, row):
    mean = X.mean(axis=0)
    return float(mean @ w + b), w * (X[row] - mean)`,
      tests: r`import numpy as np
X = np.array([[1.0, 2.0], [3.0, 6.0]]); w = np.array([2.0, -1.0])
base, v = linear_shap(X, w, 5.0, 0)
assert base == 5.0 and v.tolist() == [-2.0, 2.0]
assert base + v.sum() == X[0] @ w + 5.0` },
  ],
  interview: [{ q: "A customer asks why their loan was rejected. How can SHAP help, and what are its limits?", weak: "It shows the real reason they would default.",
    strong: "It shows which features pushed this score up or down relative to the average, which supports reason codes. It describes the model's behaviour, not causes, and correlated features can split credit oddly, so I sanity-check the reasons.",
    points: ["local contributions", "not causal", "correlation caveat"] }],
  apply: [["Banking", "Reason codes for declines."], ["Healthcare", "Why a patient is flagged."], ["HR", "Auditing an attrition model for unfair drivers."]],
  cards: [["What do SHAP values add up to?", "The prediction minus the base value."], ["Does SHAP show causes?", "No, only how the model uses features."]],
  more: "SHAP documentation; LightGBM predict with pred_contrib.",
});
