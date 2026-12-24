import { d, r } from '../../schema';
export default d({
  teach: "A DataFrame is a table with labelled rows (the **index**) and named columns, each a **Series** with one data type. Most daily work is select, filter, sort and summarise, which you already know from SQL.\n\n### Selecting\n`df['amount']` is one column as a Series; `df[['id', 'amount']]` is a smaller DataFrame. `df.loc[rows, columns]` selects by **label** and includes the end of a slice. `df.iloc[rows, columns]` selects by **position** and excludes the end.\n\n### Filtering\nA comparison produces a column of True and False, and `df[mask]` keeps the True rows. Combine masks with `&`, `|` and `~`, each comparison in brackets, because `&` binds more tightly than `>`. Python's `and` and `or` do not work on columns. `isin` matches a list and `between` a range.\n\n### New columns and order\n`assign` adds columns and returns a new frame, which lets you chain steps in the order you would say them: filter, add, sort, pick. `sort_values` takes several columns and a direction for each. `nlargest(n, column)` is a shortcut for the top rows.\n\n### Check types first\n`df.dtypes` shows whether numbers arrived as text. `df.info()` shows missing counts. A column of numbers stored as text sorts `'100'` before `'9'` and will not add up.\n\n### Missing values\nComparisons with a missing value are False, so `amount > 0` and `amount <= 0` together can cover fewer rows than the table has. Use `isna()` to see the rest.\n\n### Common mistakes\nUsing `and` between masks, forgetting brackets, assuming the index is 0, 1, 2 after filtering, and looping over rows where a column operation would do. Use `reset_index(drop=True)` when you need a fresh index.",
  example: { kind: "python", packages: ["pandas"],
      code: r`import pandas as pd
df = pd.DataFrame({'id': [101, 102, 103, 104],
                   'status': ['paid', 'paid', 'cancelled', 'paid'],
                   'amount': [500, 1200, 900, None]})
top = (df.loc[df['status'] == 'paid']
         .sort_values('amount', ascending=False)
         [['id', 'amount']])
print(top.to_string(index=False))
print(len(df), (df['amount'] > 600).sum(), (df['amount'] <= 600).sum())`,
      output: "id  amount\n102  1200.0\n101   500.0\n104     NaN\n4 2 1",
      steps: ["The filter keeps the three paid rows.", "Sorting puts the largest first; the missing amount goes last.", "The column selection keeps only what the report needs.", "There are 4 rows but only 3 are counted by the two comparisons: the missing value fails both."] },
  practice: [
    { kind: "choice", prompt: "Which selects rows where `amount` is above 100 and `city` is Pune?",
      options: ["df[(df['amount'] > 100) & (df['city'] == 'Pune')]", "df[df['amount'] > 100 and df['city'] == 'Pune']", "df[df['amount'] > 100 & df['city'] == 'Pune']", "df.iloc[amount > 100, 'Pune']"],
      answer: [0], why: "Each comparison needs its own brackets and the element-wise operator." },
    { kind: "python", prompt: "Write `city_orders(df, cities)` returning rows whose `city` is in `cities`, sorted by `city` then `amount` largest first, with a fresh index.", packages: ["pandas"],
      starter: r`import pandas as pd
def city_orders(df, cities):
    return df`,
      solution: r`import pandas as pd
def city_orders(df, cities):
    out = df[df['city'].isin(cities)]
    return out.sort_values(['city', 'amount'], ascending=[True, False]).reset_index(drop=True)`,
      tests: r`d = pd.DataFrame({'city': ['Pune', 'Delhi', 'Pune', 'Goa'], 'amount': [1, 5, 9, 2]})
r = city_orders(d, ['Pune', 'Delhi'])
assert r.values.tolist() == [['Delhi', 5], ['Pune', 9], ['Pune', 1]]
assert list(r.index) == [0, 1, 2]` },
    { kind: "python", prompt: "`biggest(df)` should return the id of the order with the largest amount. The amounts arrived as text, so it returns the wrong one. Fix it; ignore values that are not numbers.", packages: ["pandas"], bug: true,
      starter: r`import pandas as pd
def biggest(df):
    return df.sort_values('amount', ascending=False)['id'].iloc[0]`,
      solution: r`import pandas as pd
def biggest(df):
    amount = pd.to_numeric(df['amount'], errors='coerce')
    return df.loc[amount.idxmax(), 'id']`,
      tests: r`d = pd.DataFrame({'id': [1, 2, 3], 'amount': ['90', '1000', 'n/a']})
assert biggest(d) == 2` },
  ],
  held: { kind: "python", prompt: "Write `unpaid_ids(df)`: the ids, sorted, of rows whose `status` is not `paid`, including rows where status is missing.", packages: ["pandas"],
      starter: r`import pandas as pd
def unpaid_ids(df):
    return sorted(df[df['status'] == 'due']['id'].tolist())`,
      solution: r`import pandas as pd
def unpaid_ids(df):
    return sorted(df[df['status'] != 'paid']['id'].tolist())`,
      tests: r`d = pd.DataFrame({'id': [3, 1, 2, 4], 'status': ['due', 'paid', None, 'void']})
assert unpaid_ids(d) == [2, 3, 4]` },
  interview: [
    { q: "What is the difference between loc and iloc?",
      weak: "loc is for columns and iloc for rows.",
      strong: "loc selects by label and its slices include the end; iloc selects by integer position and excludes the end. After filtering or sorting, labels and positions no longer match.",
      points: ["label versus position", "slice end"],
      followups: [["After sorting, what does df.loc[0] return?", "The row labelled 0, wherever it now sits; df.iloc[0] is the first row in the new order."], ["How do you get a clean 0 to n-1 index?", "reset_index(drop=True)."], ["Why not chain df[mask][col] = value?", "It changes a temporary copy; use one df.loc[mask, col] = value."]] },
    { q: "How is pandas different from SQL for the same task?",
      weak: "pandas is just faster.",
      strong: "The operations map closely, but pandas holds data in memory, keeps row order and an index, and aligns on the index in arithmetic. For large data I filter and aggregate in the database and pull only the result.",
      points: ["in memory and index", "push work to the database"] },
  ],
  checked: {"source": "pandas documentation: Indexing and selecting data", "url": "https://pandas.pydata.org/docs/user_guide/indexing.html", "date": "24 December 2026"},
});
