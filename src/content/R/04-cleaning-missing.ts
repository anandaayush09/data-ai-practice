import { c, r } from '../schema';
export default c({
  title: "Cleaning and missing values",
  depth: "working",
  understand: {
    what: "Fixing types, duplicates, inconsistent text and gaps, and deciding what a gap means.",
    why: "Results are only as good as the rows that go in.",
    how: "Count what is missing per column, ask why it is missing, then drop, fill or flag. Parse with `errors='coerce'` and count what failed.",
    when: "Before any analysis or model.",
    alternatives: "Fix at the source, which is best when you can.",
    misleads: "Filling with zero or the mean invents data and narrows the spread. Missing is often not random, such as high incomes left blank.",
    code: r`df["amount"] = pd.to_numeric(df["amount"], errors="coerce")
df["amount_missing"] = df["amount"].isna()`,
  },
  practice: [
    { kind: "python", packages: ["pandas"], prompt: "Write `clean(df)`: strip and title-case `city`, make `amount` numeric with bad values missing, drop exact duplicate rows **after** cleaning, and add a boolean column `missing`.",
      starter: r`import pandas as pd
def clean(df):
    return df.drop_duplicates()`,
      solution: r`import pandas as pd
def clean(df):
    out = df.copy()
    out["city"] = out["city"].str.strip().str.title()
    out["amount"] = pd.to_numeric(out["amount"], errors="coerce")
    out = out.drop_duplicates()
    out["missing"] = out["amount"].isna()
    return out`,
      tests: r`d = pd.DataFrame({"city": ["pune", " Pune ", "delhi"], "amount": ["10", "10", "n/a"]})
r = clean(d)
assert r["city"].tolist() == ["Pune", "Delhi"]
assert r["missing"].tolist() == [False, True]` },
  ],
  interview: [{ q: "How do you handle missing values?", weak: "Fill them with the mean.",
    strong: "First why they are missing and how many. If it is random and small, dropping may be fine; otherwise I fill in a way that fits the meaning, keep an indicator column, and check the conclusion does not depend on the choice. For models I fit the fill on training data only.",
    points: ["reason for missingness", "indicator", "sensitivity", "fit on train only"] }],
  apply: [["Healthcare", "A lab value missing because the test was not ordered."], ["Recruiting", "Blank salary expectations."], ["Banking", "No credit history, which is itself a signal."]],
  cards: [["What does errors='coerce' do?", "Turns values that cannot be parsed into missing."], ["Why keep a missing indicator?", "The absence may carry information."]],
  more: "pandas docs: Working with missing data.",
});
