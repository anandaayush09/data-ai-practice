import { c, r } from '../schema';
export default c({
  title: "Merging and grouping",
  depth: "working",
  understand: {
    what: "`merge` joins frames on keys; `groupby` splits rows into groups and aggregates each.",
    why: "They are the pandas form of JOIN and GROUP BY.",
    how: "Pass `validate='many_to_one'` to a merge so duplicate keys raise an error. Use named aggregation: `agg(total=('amount', 'sum'))`. `dropna=False` keeps the missing group.",
    when: "Combining sources and summarising.",
    alternatives: "SQL, or DuckDB over the same frames.",
    misleads: "`groupby` drops missing keys by default, so totals shrink quietly. A many-to-many merge inflates them.",
    code: r`out = sales.merge(products, on="product", how="left", validate="many_to_one")
out.groupby("category", dropna=False).agg(total=("amount", "sum"))`,
  },
  practice: [
    { kind: "python", packages: ["pandas"], prompt: "Write `by_category(sales, products)` returning a dict of total `amount` per category. Sales of products missing from `products` must appear under `\"Unknown\"`.",
      starter: r`import pandas as pd
def by_category(sales, products):
    return sales.merge(products, on="product").groupby("category")["amount"].sum().to_dict()`,
      solution: r`import pandas as pd
def by_category(sales, products):
    m = sales.merge(products, on="product", how="left", validate="many_to_one")
    return m.fillna({"category": "Unknown"}).groupby("category")["amount"].sum().to_dict()`,
      tests: r`s = pd.DataFrame({"product": ["pen", "bag", "hat"], "amount": [10, 40, 5]})
p = pd.DataFrame({"product": ["pen", "bag"], "category": ["Stationery", "Bags"]})
assert by_category(s, p) == {"Bags": 40, "Stationery": 10, "Unknown": 5}` },
  ],
  interview: [{ q: "After a merge your total doubled. Why, and how do you prevent it?", weak: "pandas merged wrongly; I drop duplicates afterwards.",
    strong: "The key is not unique on the lookup side, so rows were multiplied. I check uniqueness, pass `validate` to the merge, and compare row counts and totals before and after. Dropping duplicates afterwards can delete real rows.",
    points: ["non-unique key", "validate argument", "compare totals"] }],
  apply: [["Developer tools", "Join errors to releases, count by release."], ["Travel", "Bookings joined to routes."], ["Customer support", "Tickets joined to agents' teams."]],
  cards: [["What does validate='many_to_one' check?", "That keys on the right side are unique."], ["How do you keep missing group keys?", "groupby(..., dropna=False)."]],
  more: "pandas docs: Merge, join, concatenate; Group by.",
});
