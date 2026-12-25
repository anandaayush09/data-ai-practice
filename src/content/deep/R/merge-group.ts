import { d, r } from '../../schema';
export default d({
  teach: "Merging and grouping are SQL joins and `GROUP BY` in pandas, with a few defaults that differ and cause real errors.\n\n### Merging\n`left.merge(right, on='key', how='left')` keeps every left row. `how` can also be `inner`, `outer` or `right`. Use `left_on` and `right_on` when the names differ. Columns with the same name get `_x` and `_y` suffixes.\n\nTwo parameters are worth using every time. `validate='many_to_one'` raises an error if the right side has duplicate keys, which is how totals get doubled. `indicator=True` adds a `_merge` column saying whether each row matched, so you can count the misses.\n\nUnlike SQL, pandas **matches missing keys with each other**. Drop or check them before merging.\n\n### Grouping\n`df.groupby('city').agg(total=('amount', 'sum'), orders=('id', 'count'))` gives one row per city with readable names. `count` skips missing values while `size` counts rows. By default groups with a **missing key are dropped**; pass `dropna=False` to keep them.\n\n`transform` returns a value for **every original row**, such as each order's share of its city total. It is the window function of pandas.\n\n### Always reconcile\nAfter a merge, compare the row count and the main total with what you had before. After grouping, check the group totals add to the overall total. These two lines of code catch most errors. Say the grain of each table out loud before you write the merge.\n\n### Common mistakes\nA many-to-many merge multiplying rows, losing the rows with no city, and averaging averages from a grouped result.",
  example: { kind: "python", packages: ["pandas"],
      code: r`import pandas as pd
orders = pd.DataFrame({'id': [1, 2, 3], 'cust': [10, 11, 99], 'amount': [500, 700, 100]})
cust = pd.DataFrame({'cust': [10, 11], 'city': ['Pune', 'Delhi']})
m = orders.merge(cust, on='cust', how='left', validate='many_to_one', indicator=True)
print(m['_merge'].value_counts().to_dict())
print(m.groupby('city')['amount'].sum().to_dict())
print(m.groupby('city', dropna=False)['amount'].sum().sum(), orders['amount'].sum())`,
      output: "{'both': 2, 'left_only': 1, 'right_only': 0}\n{'Delhi': 700, 'Pune': 500}\n1300 1300",
      steps: ["A left merge keeps all three orders and checks that each customer appears once.", "The indicator shows that one order found no customer.", "By default the grouped totals leave that order out, 100 short of the real total.", "With `dropna=False` the groups reconcile with the original total."] },
  practice: [
    { kind: "choice", prompt: "A product table accidentally has two rows for product P1. What does a left merge from sales do to sales of P1?",
      options: ["Each appears twice, doubling its total", "The first match is used", "It raises an error about duplicate keys", "They are dropped"],
      answer: [0], why: "Every matching pair becomes a row. validate=\"many_to_one\" would raise." },
    { kind: "python", prompt: "Write `share_in_city(df)`: add a column `share`, each row amount divided by its city total, keeping every row.", packages: ["pandas"],
      starter: r`import pandas as pd
def share_in_city(df):
    return df.assign(share=df['amount'] / df['amount'].sum())`,
      solution: r`import pandas as pd
def share_in_city(df):
    return df.assign(share=df['amount'] / df.groupby('city')['amount'].transform('sum'))`,
      tests: r`d = pd.DataFrame({'city': ['A', 'B', 'A'], 'amount': [30, 50, 70]})
assert share_in_city(d)['share'].tolist() == [0.3, 1.0, 0.7]` },
    { kind: "python", prompt: "`city_orders(orders, custs)` should return orders per city, including a city of `\"unknown\"`. Duplicate customer rows inflate it and unmatched orders vanish. Fix both; keep the first row per customer.", packages: ["pandas"], bug: true,
      starter: r`import pandas as pd
def city_orders(orders, custs):
    m = orders.merge(custs, on='cust', how='left')
    return m.groupby('city').size().to_dict()`,
      solution: r`import pandas as pd
def city_orders(orders, custs):
    m = orders.merge(custs.drop_duplicates('cust'), on='cust', how='left', validate='many_to_one')
    return m.fillna({'city': 'unknown'}).groupby('city').size().to_dict()`,
      tests: r`o = pd.DataFrame({'cust': [1, 1, 2]})
c = pd.DataFrame({'cust': [1, 1], 'city': ['Pune', 'Pune']})
assert city_orders(o, c) == {'Pune': 2, 'unknown': 1}` },
  ],
  held: { kind: "python", prompt: "Write `unmatched(orders, custs)`: the sorted `id`s of orders whose `cust` is not in the customer table. Use `indicator=True`.", packages: ["pandas"],
      starter: r`import pandas as pd
def unmatched(orders, custs):
    return []`,
      solution: r`import pandas as pd
def unmatched(orders, custs):
    m = orders.merge(custs[['cust']].drop_duplicates(), on='cust', how='left', indicator=True)
    return sorted(m.loc[m['_merge'] == 'left_only', 'id'].tolist())`,
      tests: r`o = pd.DataFrame({'id': [5, 3, 9], 'cust': [1, 7, 8]})
c = pd.DataFrame({'cust': [1, 1]})
assert unmatched(o, c) == [3, 9]` },
  interview: [
    { q: "After a merge your revenue doubled. How do you debug it?",
      weak: "Divide by two.",
      strong: "Check the key is unique on the side I expected to be one row per key, compare row counts before and after, find the duplicated keys and decide why they exist, then deduplicate or aggregate before merging and add validate.",
      points: ["key uniqueness", "row counts", "fix the cause"],
      followups: [["Why not drop_duplicates on the result?", "It may remove genuine repeated rows and it hides the cause."], ["What if duplicates are real history?", "Join on the key and the validity dates, so one version matches each order."], ["How would you stop it recurring?", "validate in the merge and a uniqueness test on the source."]] },
    { q: "What is the difference between transform and agg?",
      weak: "They are the same.",
      strong: "agg returns one row per group; transform returns a result aligned with every original row, so it is used to add group totals or centred values.",
      points: ["one row per group", "aligned to rows"] },
  ],
  checked: {"source": "pandas documentation: DataFrame.merge and Group by", "url": "https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html", "date": "24 December 2026"},
});
