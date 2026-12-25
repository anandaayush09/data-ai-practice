import { d, r } from '../../schema';
export default d({
  teach: "Cleaning decides what your numbers mean, so make each decision visible and repeatable in code, never by editing the raw file.\n\n### Look first\nCount rows, check types, count missing values per column, count distinct values of categories and look at minimum and maximum. Impossible ages, dates in the future and `'Pune '` with a trailing space all show up here.\n\n### Why is it missing?\n- **Completely at random**: a sensor dropped packets.\n- **Related to other known columns**: older users skip the app field more.\n- **Related to the missing value itself**: high earners hide income.\n\nThe third cannot be fixed by filling from what you have. Knowing which you face decides the treatment.\n\n### Treatments\nDrop rows when few are affected and the gap is random. Fill with a median or a group median and **add a flag column**, so the fact of being missing is kept. Keep it as its own category for text. Never fill an outcome you are trying to predict.\n\nIn machine learning, compute fill values from the **training data only** and apply them to the test data, otherwise information leaks.\n\n### Order matters\nStrip and standardise text, convert types, then remove duplicates; otherwise `'a@x.com'` and `'A@x.com '` survive as two people. Parse with `errors='coerce'` and **count** what became missing, so bad input is not silently thrown away.\n\n### Duplicates\nDecide what makes a row the same thing: the whole row, or an order id. When keeping the latest version, sort by time before dropping.\n\n### Common mistakes\nFilling money with zero, filling everything with the mean, and not writing down how many rows each step changed.",
  example: { kind: "python", packages: ["pandas"],
      code: r`import pandas as pd
raw = pd.DataFrame({'city': [' pune', 'Pune', 'DELHI', None],
                    'amount': ['500', '500', 'n/a', '300']})
df = raw.assign(city=raw['city'].str.strip().str.title(),
                amount=pd.to_numeric(raw['amount'], errors='coerce'))
print(df.isna().sum().to_dict())
df = df.drop_duplicates()
df['amount_missing'] = df['amount'].isna()
df['amount'] = df['amount'].fillna(df['amount'].median())
print(df.to_string(index=False))`,
      output: "{'city': 1, 'amount': 1}\n city  amount  amount_missing\n Pune   500.0           False\nDelhi   400.0            True\n  NaN   300.0           False",
      steps: ["Text is standardised first and amounts are converted; `n/a` becomes missing.", "The count shows one missing city and one missing amount before anything is filled.", "Only after standardising do the two Pune rows count as duplicates.", "The flag records which amount was filled in."] },
  practice: [
    { kind: "choice", prompt: "Income is blank mostly for high earners. You fill blanks with the median. What happens?",
      options: ["Average income is understated and the spread is narrowed", "Nothing changes, because the median is robust to outliers", "Average income is overstated", "Only the mode changes"],
      answer: [0], why: "The missing values were high, and they are replaced with a middle value." },
    { kind: "python", prompt: "Write `latest_per_order(df)`: one row per `order_id`, the one with the latest `updated`, ordered by `order_id`.", packages: ["pandas"],
      starter: r`import pandas as pd
def latest_per_order(df):
    return df.drop_duplicates('order_id')`,
      solution: r`import pandas as pd
def latest_per_order(df):
    s = df.sort_values('updated').drop_duplicates('order_id', keep='last')
    return s.sort_values('order_id').reset_index(drop=True)`,
      tests: r`d = pd.DataFrame({'order_id': [2, 1, 2], 'updated': ['2026-01-03', '2026-01-01', '2026-01-02'], 'status': ['shipped', 'new', 'paid']})
r = latest_per_order(d)
assert r['status'].tolist() == ['new', 'shipped']` },
    { kind: "python", prompt: "`impute(train, test)` fills missing `x` with a median. It uses the test data when computing it, which leaks information. Return the two filled Series using the training median only.", packages: ["pandas"], bug: true,
      starter: r`import pandas as pd
def impute(train, test):
    m = pd.concat([train, test]).median()
    return train.fillna(m), test.fillna(m)`,
      solution: r`import pandas as pd
def impute(train, test):
    m = train.median()
    return train.fillna(m), test.fillna(m)`,
      tests: r`import pandas as pd
a, b = impute(pd.Series([1.0, 3.0, None]), pd.Series([100.0, 200.0, None]))
assert a.tolist() == [1, 3, 2]
assert b.tolist() == [100, 200, 2]` },
  ],
  held: { kind: "python", prompt: "Write `to_amount(series)`: turn strings like `\"1,200\"` or `\" 300 \"` into numbers, and anything else into missing. Return `(numbers, how_many_failed)`, not counting values that were already missing.", packages: ["pandas"],
      starter: r`import pandas as pd
def to_amount(series):
    n = pd.to_numeric(series, errors='coerce')
    return n, int(n.isna().sum())`,
      solution: r`import pandas as pd
def to_amount(series):
    text = series.str.replace(',', '').str.strip()
    n = pd.to_numeric(text, errors='coerce')
    return n, int((n.isna() & series.notna()).sum())`,
      tests: r`import pandas as pd
n, bad = to_amount(pd.Series(['1,200', ' 300 ', 'abc', None]))
assert n.iloc[:2].tolist() == [1200, 300]
assert bad == 1` },
  interview: [
    { q: "How do you decide what to do with missing values?",
      weak: "Fill them with the mean.",
      strong: "First how many and in which columns, then why, by comparing rows with and without the value. Then drop, fill or flag according to the reason and the use, and report the effect of the choice on the result.",
      points: ["find the reason", "choose per column", "report the effect"],
      followups: [["How do you test whether missingness is random?", "Compare other columns and the outcome between missing and present rows; a clear difference means it is not completely random."], ["Why keep a flag column?", "Being missing can itself be predictive, and it keeps the filled values visible."], ["What can you never test from the data alone?", "Whether it depends on the unseen value itself; that needs knowledge of how the data is collected."]] },
    { q: "A column went from 1% to 30% missing this week. What do you do?",
      weak: "Impute it and continue.",
      strong: "Treat it as a pipeline incident: check the source, a schema or app release, and a failed join. Pause or mark the affected report rather than filling a large gap quietly.",
      points: ["investigate the source", "do not hide it"] },
  ],
  checked: {"source": "pandas documentation: Working with missing data", "url": "https://pandas.pydata.org/docs/user_guide/missing_data.html", "date": "24 December 2026"},
});
