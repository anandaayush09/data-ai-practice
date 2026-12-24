import { c, r } from '../schema';
export default c({
  title: "Exploratory analysis and charts",
  depth: "working",
  understand: {
    what: "Looking before concluding: shapes, ranges, distributions, relationships and oddities, with numbers and plots.",
    why: "It catches impossible values and wrong assumptions before they reach a report or model.",
    how: "Start with `info`, `describe` and `value_counts`, then a histogram per number, counts per category, and the target against the main features. Write down each surprise.",
    when: "With any new dataset.",
    alternatives: "A profiling library, which saves typing but not thinking.",
    misleads: "A trend in the total can reverse inside every group (Simpson's paradox). Bin width and axis range change the story.",
    code: r`df["amount"].plot.hist(bins=30)
df.groupby("segment")["converted"].agg(["mean", "size"])`,
  },
  practice: [
    { kind: "python", packages: ["pandas"], prompt: "Write `rates(df)` returning, for each `segment`, a tuple `(rate, n)` of the mean of `converted` (rounded to 2) and the row count.",
      starter: r`import pandas as pd
def rates(df):
    return df.groupby("segment")["converted"].mean().to_dict()`,
      solution: r`import pandas as pd
def rates(df):
    g = df.groupby("segment")["converted"].agg(["mean", "size"])
    return {k: (round(float(v["mean"]), 2), int(v["size"])) for k, v in g.iterrows()}`,
      tests: r`d = pd.DataFrame({"segment": ["a", "a", "a", "b"], "converted": [1, 0, 0, 1]})
assert rates(d) == {"a": (0.33, 3), "b": (1.0, 1)}` },
  ],
  interview: [{ q: "You get a new dataset. What do you do first?", weak: "Train a model and see the score.",
    strong: "Understand what a row is and where it came from, then types, missing values, duplicates, ranges and distributions, then relationships with the outcome. I list questions for the data owner before modelling.",
    points: ["grain and source", "quality checks", "distributions", "questions back"] }],
  apply: [["Manufacturing", "Spot a sensor stuck at one value."], ["Healthcare", "Find impossible dates."], ["E-commerce", "See that one seller drives a spike."]],
  cards: [["Why show n beside a rate?", "A rate from a handful of rows means little."], ["What is Simpson's paradox?", "A trend in groups that reverses when they are combined."]],
  more: "pandas docs: Chart visualization; Matplotlib tutorials.",
});
