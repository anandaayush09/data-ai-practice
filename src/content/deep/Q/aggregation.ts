import { d, r } from '../../schema';
import { SHOP } from '../../data';
export default d({
  teach: "An aggregate turns many rows into one number. `GROUP BY` decides how many numbers you get: one per distinct combination of the grouped columns.\n\n### The rule of the grain\nEvery selected column must either be grouped or be inside an aggregate. Before writing the query, say the grain aloud: \"one row per city per month\". The `GROUP BY` list is that sentence.\n\n### Counting\n`COUNT(*)` counts rows. `COUNT(column)` counts rows where the column is not `NULL`. `COUNT(DISTINCT column)` counts different values. Mixing these up changes a metric without raising any error.\n\n### Empty sets\nOver no rows, `COUNT` gives 0 but `SUM`, `AVG`, `MIN` and `MAX` give `NULL`. Wrap a sum in `COALESCE(..., 0)` when zero is the honest answer.\n\n### Filtering\n`WHERE` removes rows before grouping. `HAVING` removes groups afterwards and can use aggregates. Filter early when you can: fewer rows to group.\n\n### Conditional aggregation\nOne query can count several things at once: `COUNT(*) FILTER (WHERE status = 'paid')`, or `SUM(CASE WHEN status = 'paid' THEN amount END)` in databases without `FILTER`. It avoids joining several subqueries back together.\n\n### Averages of averages\nThe average of city averages gives a city with one order the same weight as a city with a thousand. For an overall figure, divide the total by the total count. Show both only if you can say which question each one answers.\n\n### Integer division\nIn PostgreSQL, `1 / 2` is 0 because both sides are integers. Multiply by `1.0` or cast before dividing, or every conversion rate you report will be zero.",
  example: { kind: "sql", setup: SHOP,
      code: r`SELECT status,
       COUNT(*) AS orders,
       SUM(amount) AS total,
       ROUND(AVG(amount), 1) AS average,
       COUNT(DISTINCT customer_id) AS customers
FROM orders
GROUP BY status
ORDER BY total DESC;`,
      output: "status | orders | total | average | customers\npaid | 6 | 4600 | 766.7 | 3\ncancelled | 1 | 900 | 900 | 1\nrefunded | 1 | 250 | 250 | 1",
      steps: ["The grain is one row per status.", "`COUNT(*)` counts orders while `COUNT(DISTINCT customer_id)` counts people.", "Paid has 6 orders from 3 customers, so some customers ordered more than once."] },
  practice: [
    { kind: "sql", prompt: "Show each `city` with its number of customers.", setup: SHOP,
      starter: r`SELECT city FROM customers`,
      solution: r`SELECT city, COUNT(*) FROM customers GROUP BY city` },
    { kind: "sql", prompt: "In one row, show `paid` (number of paid orders), `not_paid` (all others) and `paid_share`, the paid fraction of all orders rounded to 2 decimals.", setup: SHOP,
      starter: r`SELECT COUNT(*) AS paid, 0 AS not_paid, 0 AS paid_share FROM orders`,
      solution: r`SELECT COUNT(*) FILTER (WHERE status = 'paid') AS paid,
       COUNT(*) FILTER (WHERE status <> 'paid') AS not_paid,
       ROUND(COUNT(*) FILTER (WHERE status = 'paid') * 1.0 / COUNT(*), 2) AS paid_share
FROM orders` },
    { kind: "sql", prompt: "This reports the average paid order value as the average of each customer's average. Return the true overall average, rounded to 2 decimals.", setup: SHOP, bug: true,
      starter: r`SELECT ROUND(AVG(a), 2) AS avg_order
FROM (SELECT AVG(amount) AS a FROM orders WHERE status = 'paid' GROUP BY customer_id) x`,
      solution: r`SELECT ROUND(AVG(amount), 2) AS avg_order FROM orders WHERE status = 'paid'` },
  ],
  held: { kind: "sql", prompt: "Show `customer_id` for customers whose paid orders total more than 1000.", setup: SHOP,
      starter: r`SELECT customer_id FROM orders WHERE status = 'paid'`,
      solution: r`SELECT customer_id FROM orders WHERE status = 'paid' GROUP BY customer_id HAVING SUM(amount) > 1000` },
  interview: [
    { q: "When do you use WHERE and when HAVING?",
      weak: "HAVING is for GROUP BY queries, WHERE for others.",
      strong: "WHERE filters rows before grouping, HAVING filters groups after. A condition on a raw column goes in WHERE; a condition on a SUM or COUNT must go in HAVING.",
      points: ["before and after grouping", "aggregates in HAVING"],
      followups: [["Can a query have both?", "Yes: WHERE limits the rows, then HAVING limits the groups."], ["Which is cheaper for a plain column filter?", "WHERE, because fewer rows reach the grouping step."]] },
    { q: "A conversion rate comes out as 0 for every group. What happened?",
      weak: "There were no conversions.",
      strong: "Integer division: the counts are integers, so anything below one truncates to zero. I multiply by 1.0 or cast to numeric.",
      points: ["integer division", "the fix"] },
  ],
  checked: {"source": "PostgreSQL documentation: aggregate functions", "url": "https://www.postgresql.org/docs/current/functions-aggregate.html", "date": "24 December 2026"},
});
