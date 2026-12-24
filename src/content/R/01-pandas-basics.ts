import { c, r } from '../schema';
export default c({
  title: "pandas basics",
  depth: "working",
  understand: {
    what: "A DataFrame is a table with labelled rows and columns; a Series is one column. You select, filter, sort and add columns on them.",
    why: "It is the everyday tool for data that does not fit a spreadsheet or needs repeatable steps.",
    how: "Filter with a boolean condition inside `.loc`, combine conditions with `&` and `|` with brackets round each, and chain steps.",
    when: "Data that fits in memory, exploration and automation.",
    alternatives: "SQL at the source, Polars or DuckDB for larger data.",
    misleads: "Rows with missing values drop out of comparisons, so `x > 0` and `x <= 0` together may not cover every row.",
    code: r`paid = df.loc[(df["status"] == "paid") & (df["amount"] > 100), ["region", "amount"]]`,
  },
  practice: [
    { kind: "python", packages: ["pandas"], prompt: "Write `top_paid(df, n)` returning the `n` largest paid orders as a DataFrame with columns `id` and `amount`, largest first.",
      starter: r`import pandas as pd
def top_paid(df, n):
    return df.head(n)`,
      solution: r`import pandas as pd
def top_paid(df, n):
    return df.loc[df["status"] == "paid", ["id", "amount"]].nlargest(n, "amount")`,
      tests: r`d = pd.DataFrame({"id": [1, 2, 3, 4], "status": ["paid", "cancelled", "paid", "paid"], "amount": [50, 900, 300, 100]})
r = top_paid(d, 2)
assert list(r.columns) == ["id", "amount"]
assert r["id"].tolist() == [3, 4]` },
  ],
  interview: [{ q: "What is the difference between `loc` and `iloc`?", weak: "They are interchangeable.",
    strong: "`loc` selects by label and includes the end of a slice; `iloc` selects by integer position and excludes it. I use `loc` with a condition and column list so the intent is visible.",
    points: ["label against position", "slice ends differ"] }],
  apply: [["HR", "Filter applicants by stage and experience."], ["Logistics", "List shipments over their promised days."], ["Healthcare", "Pick visits of one department in a month."]],
  cards: [["How do you combine two conditions in pandas?", "With & or |, each condition in brackets."], ["loc or iloc for labels?", "loc."]],
  more: "pandas docs: 10 minutes to pandas.",
});
