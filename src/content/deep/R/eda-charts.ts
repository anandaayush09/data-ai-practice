import { d, r } from '../../schema';
export default d({
  teach: "Exploratory analysis is how you learn what the data can and cannot support before you promise anyone an answer.\n\n### A fixed order\n1. **Shape and meaning**: how many rows, what one row is, the time range.\n2. **Quality**: types, missing values, duplicates, impossible values.\n3. **One variable at a time**: distributions of numbers, counts of categories.\n4. **Pairs**: each important input against the outcome, and inputs against each other.\n5. **Time**: trends, gaps and sudden jumps.\n6. **Write down** every surprise and the question it raises.\n\n### Choosing a chart\nHistogram or box plot for one number. Bar chart for counts or a measure by category, starting at zero. Line for change over time. Scatter for two numbers, with transparency when points pile up. Show the number of cases beside any rate, because 100% of 2 users is not a finding.\n\n### Reading with care\nA mean by group hides the spread inside it. A bin width or a cut axis can create or remove a story. A total can trend one way while every segment trends the other. A sudden step is more often a logging change than a change in behaviour.\n\n### Leakage hunting\nIn modelling work, look for inputs that predict the outcome suspiciously well. They are often recorded after it happened.\n\n### Stop when you can answer\nExploration has no natural end. Tie it to the decision: which checks would change what you recommend?\n\n### Common mistakes\nJumping to a model, making twenty charts with no conclusion, exploring on the test set, and presenting a pattern found by searching as if it had been predicted.",
  example: { kind: "python", packages: ["pandas"],
      code: r`import pandas as pd
df = pd.DataFrame({'segment': ['new']*6 + ['old']*2,
                   'spend':   [100, 120, 90, 110, 100, 900, 300, 320],
                   'bought':  [0, 0, 1, 0, 0, 0, 1, 1]})
print(df['spend'].describe()[['mean', '50%', 'max']].round(1).to_dict())
out = df.groupby('segment').agg(rate=('bought', 'mean'), n=('bought', 'size'),
                                median_spend=('spend', 'median'))
print(out.round(2))`,
      output: "{'mean': 255.0, '50%': 115.0, 'max': 900.0}\n         rate  n  median_spend\nsegment                       \nnew      0.17  6         105.0\nold      1.00  2         310.0",
      steps: ["`describe` shows the mean well above the median, a sign of skew or an odd value.", "The maximum of 900 is the value to investigate.", "Rates are shown with their counts.", "The old segment buys every time, but from two customers: a lead to check, not a conclusion."] },
  practice: [
    { kind: "choice", prompt: "Which chart best shows the distribution of delivery times?",
      options: ["Histogram", "Pie chart", "Stacked line", "Gauge"],
      answer: [0], why: "A histogram shows shape, skew and odd values." },
    { kind: "python", prompt: "Write `profile(df)`: a dict from column name to `(missing, distinct)`, where distinct does not count missing.", packages: ["pandas"],
      starter: r`def profile(df):
    return {c: (0, 0) for c in df.columns}`,
      solution: r`def profile(df):
    return {c: (int(df[c].isna().sum()), int(df[c].nunique())) for c in df.columns}`,
      tests: r`import pandas as pd
d = pd.DataFrame({'a': [1, 1, None], 'b': ['x', 'y', 'y']})
assert profile(d) == {'a': (1, 1), 'b': (0, 2)}` },
    { kind: "choice", prompt: "A feature `days_since_cancellation` predicts churn almost perfectly. What should you do?",
      options: ["Remove it: it only exists after the outcome, so it leaks", "Keep it, because predictive accuracy is what matters most", "Normalise it first", "Collect more of it"],
      answer: [0], why: "At prediction time the customer has not cancelled, so the value cannot be known." },
  ],
  held: { kind: "python", prompt: "Write `rates(df, min_n)`: for segments with at least `min_n` rows, a dict of segment to the mean of `converted`, rounded to 2.", packages: ["pandas"],
      starter: r`def rates(df, min_n):
    return df.groupby('segment')['converted'].mean().round(2).to_dict()`,
      solution: r`def rates(df, min_n):
    g = df.groupby('segment')['converted'].agg(['mean', 'size'])
    return g.loc[g['size'] >= min_n, 'mean'].round(2).to_dict()`,
      tests: r`import pandas as pd
d = pd.DataFrame({'segment': ['a', 'a', 'a', 'b'], 'converted': [1, 0, 0, 1]})
assert rates(d, 2) == {'a': 0.33}` },
  interview: [
    { q: "You are given a new dataset. What do you do first?",
      weak: "Train a model to see what works.",
      strong: "Ask what one row is and what decision it serves, then check row counts, time range, types, missing values, duplicates and odd values, look at distributions and the outcome against key inputs, and note what I cannot answer with it.",
      points: ["grain and purpose", "quality checks", "limits"],
      followups: [["How long do you explore?", "Until the checks that could change the recommendation are done; I time box it and report."], ["You find 8% duplicate rows. Now what?", "Find out how they arose before removing them, since they may be real repeat events."], ["A sudden jump in March. Real?", "Check releases, tracking changes and whether other independent sources moved too."]] },
    { q: "Why show the count next to a percentage?",
      weak: "To fill the chart.",
      strong: "A rate from a handful of cases swings widely by chance. The count lets the reader judge how much to trust it.",
      points: ["small samples are noisy", "reader can judge"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 1, Exploratory Data Analysis", "date": "24 December 2026"},
});
