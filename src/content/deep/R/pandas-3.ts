import { d, r } from '../../schema';
export default d({
  teach: "pandas 3, released in January 2026, changed two behaviours that older code and older answers rely on.\n\n### Copy-on-write is the only mode\nEvery selection from a DataFrame now **behaves as a copy**. Changing it never changes the original. Internally pandas delays the real copy until something is written, so it is not wasteful.\n\nThe practical effect is that **chained assignment no longer works**. `df[df['a'] > 1]['b'] = 0` selects, then assigns into the selection, so `df` stays as it was. Assign in one step instead: `df.loc[df['a'] > 1, 'b'] = 0`.\n\nThe same applies to a column taken out: `s = df['b']` followed by a change to `s` leaves `df` alone. Put the result back with `df['b'] = s`. Old habits such as adding `.copy()` only to silence warnings are no longer needed.\n\n### Text has its own type\nText columns now use a dedicated string dtype, shown as `str`, instead of `object`. Code that tests `df[col].dtype == object` to find text silently finds nothing. Use `pd.api.types.is_string_dtype`, or `select_dtypes(include='str')`. Assigning a number into a text column raises an error rather than quietly mixing types.\n\n### Upgrading safely\nRead the release notes, run the tests under the last 2.x version first and clear its deprecation warnings, then upgrade. Compare key outputs before and after: row counts, totals and a few known rows. Silent no-ops are the risk, so tests that check values matter more than tests that only check the code runs.\n\n### Common mistakes\nTrusting an old answer online, assuming a function modifies the frame passed to it, and leaving `inplace=True` chains on selected columns.",
  example: { kind: "python", packages: ["pandas"],
      code: r`import pandas as pd
print(pd.__version__.split('.')[0])
df = pd.DataFrame({'name': ['a', 'b'], 'amount': [500, 1500]})
part = df[df['amount'] > 1000]
part.loc[:, 'amount'] = 1000
print('after changing the selection', df['amount'].tolist())
df.loc[df['amount'] > 1000, 'amount'] = 1000
print('after one loc on df         ', df['amount'].tolist())
print(df['name'].dtype, df['name'].dtype == object)`,
      output: "3\nafter changing the selection [500, 1500]\nafter one loc on df          [500, 1000]\nstr False",
      steps: ["The first line prints the major version the example ran on.", "Changing `part` leaves `df` untouched: a selection behaves as a copy.", "One `loc` call on `df` itself does change it.", "Under pandas 3 the text column is not `object`. Older versions print different results here, so check which version you are on."] },
  practice: [
    { kind: "choice", prompt: "In pandas 3, what does `s = df[\"x\"]; s.iloc[0] = 99` do to `df`?",
      options: ["Nothing: s behaves as a copy", "Changes the first value of x", "Raises an error", "Changes every value of x"],
      answer: [0], why: "Any selection behaves as a copy, so only s changes." },
    { kind: "python", prompt: "Write `apply_discount(df, rate)` that returns a new frame where `price` of rows with `sale` True is reduced by `rate`. The frame passed in must not change.", packages: ["pandas"], bug: true,
      starter: r`import pandas as pd
def apply_discount(df, rate):
    df[df['sale']]['price'] = df['price'] * (1 - rate)
    return df`,
      solution: r`import pandas as pd
def apply_discount(df, rate):
    out = df.copy()
    out['price'] = out['price'].astype(float)
    out.loc[out['sale'], 'price'] *= 1 - rate
    return out`,
      tests: r`d = pd.DataFrame({'price': [100, 200], 'sale': [True, False]})
r = apply_discount(d, 0.1)
assert r['price'].tolist() == [90.0, 200.0]
assert d['price'].tolist() == [100, 200]` },
    { kind: "python", prompt: "`text_columns(df)` should list the columns that hold text. It compares with `object` and misses them under pandas 3. Fix it so it works on both.", packages: ["pandas"], bug: true,
      starter: r`def text_columns(df):
    return [c for c in df.columns if df[c].dtype == object]`,
      solution: r`import pandas as pd
def text_columns(df):
    return [c for c in df.columns if pd.api.types.is_string_dtype(df[c])]`,
      tests: r`import pandas as pd
d = pd.DataFrame({'a': ['x', 'y'], 'b': [1, 2], 'c': ['p', 'q']})
assert text_columns(d) == ['a', 'c']` },
  ],
  held: { kind: "choice", prompt: "A script upgraded to pandas 3 runs without errors but its cleaned column is unchanged in the output. The most likely cause is:",
      options: ["It assigned through a chain such as df[mask][col] = value", "It used a string method on a column that now has the new str type", "It relied on a default that changed, so missing values are now kept", "It sorted the frame without assigning the result back to a name"],
      answer: [0], why: "Chained assignment now changes a temporary copy." },
  interview: [
    { q: "How would you upgrade a production job from pandas 2 to 3?",
      weak: "Change the version number and deploy.",
      strong: "Pin versions, run tests on the latest 2.x and fix its warnings, read the release notes, upgrade in a branch and compare outputs on the same input: row counts, totals, null counts and sample rows.",
      points: ["warnings first", "compare outputs"],
      followups: [["Why compare outputs if tests pass?", "Chained assignment fails silently, and tests may not check the values it should have changed."], ["How would you find chained assignments?", "Turn warnings into errors on 2.x with copy-on-write enabled, and search for bracket-bracket assignment."], ["What if a dependency is not ready?", "Keep the pin, record why, and isolate that job until it is."]] },
    { q: "What does copy-on-write mean?",
      weak: "pandas copies everything each time.",
      strong: "Results of indexing behave as independent copies, but data is shared until one side writes, at which point pandas copies what it needs.",
      points: ["behaves as a copy", "copies lazily"] },
  ],
  checked: {"source": "pandas 3.0.0 release notes", "url": "https://pandas.pydata.org/docs/whatsnew/v3.0.0.html", "date": "24 December 2026"},
});
