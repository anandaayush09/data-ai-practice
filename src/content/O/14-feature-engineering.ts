import { c, r } from '../schema';
export default c({
  title: "Feature engineering",
  depth: "working",
  understand: {
    what: "Creating inputs that express what matters: ratios, counts over windows, recency, encodings.",
    why: "Good features often beat a fancier model.",
    how: "Use only data before the prediction moment; aggregate with explicit windows; encode categories inside the pipeline; keep the same code for training and serving.",
    when: "Tabular problems.",
    alternatives: "Learned representations for text and images.",
    misleads: "Target encoding computed on all rows leaks the label. A window that includes the event being predicted does too.",
    code: r`df["prev_orders"] = df.groupby("user").cumcount()   # only earlier rows`,
  },
  practice: [
    { kind: "python", packages: ["pandas"], prompt: "`df` has `user`, `day`, `amount`. Write `add_history(df)` adding `prev_total`: the user's total amount **before** that row, ordered by day.",
      starter: r`import pandas as pd
def add_history(df):
    df = df.sort_values(["user", "day"]).copy()
    df["prev_total"] = df.groupby("user")["amount"].transform("sum")
    return df`,
      solution: r`import pandas as pd
def add_history(df):
    df = df.sort_values(["user", "day"]).copy()
    df["prev_total"] = df.groupby("user")["amount"].cumsum() - df["amount"]
    return df`,
      tests: r`d = pd.DataFrame({"user": ["a", "b", "a", "a"], "day": [2, 1, 1, 3], "amount": [20, 5, 10, 30]})
r = add_history(d)
assert r["prev_total"].tolist() == [0, 10, 30, 0]` },
  ],
  interview: [{ q: "What features would you build for churn?", weak: "All columns in the database.",
    strong: "Recency and frequency of use, trend against the user's own past, support contacts, plan and tenure, payment failures, all computed with windows ending before the scoring date.",
    points: ["behaviour over windows", "trends", "no future data"] }],
  apply: [["Banking", "Spend velocity for fraud."], ["E-commerce", "Days since last order."], ["Manufacturing", "Rolling vibration averages."]],
  cards: [["Risk of target encoding?", "Leaking the label."], ["What is a point-in-time feature?", "Computed only from data known then."]],
  more: "Designing Machine Learning Systems: feature engineering.",
});
