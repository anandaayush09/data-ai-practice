import { c } from '../schema';
export default c({
  title: "Merging in Power Query",
  depth: "working",
  understand: {
    what: "Merge joins two queries on matching columns, like a SQL join. Append stacks tables with the same columns, like UNION ALL.",
    why: "Reports need facts joined to descriptions, such as sales to product categories.",
    how: "Home > Merge Queries, pick the key in each, choose the join kind (left outer keeps every row of the first), then expand the columns you need.",
    when: "Instead of thousands of lookup formulas.",
    alternatives: "XLOOKUP for one column, data model relationships, SQL joins.",
    misleads: "A duplicated key on the lookup side multiplies rows and inflates totals. Matching is case-sensitive and spaces count. Always compare row count and total before and after.",
  },
  practice: [
    { kind: "file", prompt: "Clean **sales.csv** as before, then merge **products.csv** on `product` to get each row's category. Report paid totals by category.", files: ["sales.csv", "products.csv"],
      checks: [
        { ask: "Paid total for Bags", expect: "176400", sql: "SELECT SUM(amount::numeric) FROM (SELECT DISTINCT * FROM sales) s JOIN products p USING (product) WHERE status = 'paid' AND category = 'Bags'", pandas: "s = pd.read_csv('sales.csv').drop_duplicates().merge(pd.read_csv('products.csv'), on='product')\ns[(s.status == 'paid') & (s.category == 'Bags')].amount.sum()" },
        { ask: "Paid total for Stationery", expect: "22500", sql: "SELECT SUM(amount::numeric) FROM (SELECT DISTINCT * FROM sales) s JOIN products p USING (product) WHERE status = 'paid' AND category = 'Stationery'", pandas: "s = pd.read_csv('sales.csv').drop_duplicates().merge(pd.read_csv('products.csv'), on='product')\ns[(s.status == 'paid') & (s.category == 'Stationery')].amount.sum()" },
      ] },
    { kind: "choice", prompt: "After a left merge your table grew from 300 rows to 340. What is the likeliest cause?", options: ["The product table has duplicate keys", "Left merges always add rows", "The key column has blanks in the sales table"], answer: [0], why: "Each sales row matched more than one product row." },
  ],
  interview: [{ q: "What do you check after a merge?", weak: "That it ran without errors.",
    strong: "Row count against the left table, the total of the main measure, and how many rows got no match. If rows grew, the lookup key is not unique; if many are unmatched, I look for spaces, case and type differences.",
    points: ["row count", "totals", "unmatched keys"] }],
  apply: [["Healthcare", "Join visits to a department list."], ["Banking", "Join transactions to merchant categories."], ["Manufacturing", "Join production logs to machine details."]],
  cards: [["Which join keeps all rows of the first table?", "Left outer."], ["Merge or Append to stack months?", "Append."]],
  more: "Microsoft Learn: Merge queries overview.",
});
