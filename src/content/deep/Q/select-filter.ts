import { d, r } from '../../schema';
import { SHOP, STAFF } from '../../data';
export default d({
  teach: "A query reads like English but the database does not run it top to bottom. It goes `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `DISTINCT`, `ORDER BY`, `LIMIT`. Knowing this order explains most beginner errors.\n\n### Choosing rows\n`WHERE` tests each row and keeps the ones where the condition is true. Combine tests with `AND`, `OR` and `NOT`. `AND` binds more tightly than `OR`, so `status = 'paid' AND amount > 100 OR city = 'Pune'` is not what most people mean. Write the brackets.\n\nThree shortcuts cover most filters. `IN ('a', 'b')` matches a list. `BETWEEN 10 AND 20` includes both ends. `LIKE 'A%'` matches text starting with A, where `%` is any run of characters and `_` is exactly one.\n\n### NULL is not a value\n`NULL` means unknown. `amount = NULL` is never true, and neither is `amount <> 100` when the amount is `NULL`. Use `IS NULL` and `IS NOT NULL`.\n\n### Sorting and trimming\nWithout `ORDER BY`, the database may return rows in any order, and that order can change tomorrow. To make \"top 3\" stable, sort by the measure and then by a unique column, such as `ORDER BY amount DESC, id`. `LIMIT` cuts after sorting, so ties at the cut are settled by your second sort column.\n\n### Dates\nFor a date range, use `>= start` and `< the day after the end`. It works for dates and timestamps alike, while `BETWEEN` with a date on a timestamp column stops at midnight at the start of the last day.\n\n### A habit worth keeping\nBefore adding filters, count the rows. After adding each one, count again. A filter that removes far more or far fewer rows than you expected is the earliest sign of a wrong column or a hidden `NULL`.",
  example: { kind: "sql", setup: SHOP,
      code: r`SELECT id, amount, status FROM orders
WHERE status IN ('paid', 'refunded') AND amount >= 400
ORDER BY amount DESC, id
LIMIT 4;`,
      output: "id | amount | status\n107 | 1500 | paid\n102 | 1200 | paid\n105 | 700 | paid\n101 | 500 | paid",
      steps: ["`FROM orders` starts with all 8 orders.", "`WHERE` keeps paid or refunded orders of 400 or more, so the cancelled 900 and the 300 and 250 go.", "`ORDER BY amount DESC, id` puts the largest first and breaks ties by id.", "`LIMIT 4` keeps the first four after sorting."] },
  practice: [
    { kind: "sql", prompt: "Show the `name` of customers who live in Pune or Delhi, sorted by name.", setup: SHOP, ordered: true,
      starter: r`SELECT name FROM customers`,
      solution: r`SELECT name FROM customers WHERE city IN ('Pune', 'Delhi') ORDER BY name` },
    { kind: "sql", prompt: "Show `id` and `order_date` of the 3 most recent paid orders, newest first.", setup: SHOP, ordered: true,
      starter: r`SELECT id, order_date FROM orders ORDER BY order_date DESC LIMIT 3`,
      solution: r`SELECT id, order_date FROM orders WHERE status = 'paid' ORDER BY order_date DESC, id DESC LIMIT 3` },
    { kind: "sql", prompt: "This should list employees who are not managed by employee 1, including anyone with no manager. One row is missing. Fix it.", setup: STAFF, bug: true, hint: "What does `NULL <> 1` give?",
      starter: r`SELECT name FROM employees WHERE manager_id <> 1`,
      solution: r`SELECT name FROM employees WHERE manager_id <> 1 OR manager_id IS NULL` },
  ],
  held: { kind: "choice", prompt: "A table has a timestamp column `at`. Which condition returns every row from 1 March to 31 March, including the whole of the last day?",
      options: ["at >= '2026-03-01' AND at < '2026-04-01'", "at BETWEEN '2026-03-01' AND '2026-03-31'", "at >= '2026-03-01' AND at <= '2026-03-31'", "at LIKE '2026-03%'"],
      answer: [0], why: "The half-open range includes every time on 31 March. The others stop at midnight as 31 March begins, or treat a timestamp as text." },
  interview: [
    { q: "Why can you not use a column alias from SELECT inside WHERE?",
      weak: "It is just a SQL rule.",
      strong: "Because WHERE is evaluated before SELECT, so the alias does not exist yet. I repeat the expression, or compute it in a CTE or subquery and filter outside.",
      points: ["evaluation order", "a workaround"],
      followups: [["Why can ORDER BY use the alias?", "It is evaluated after SELECT, so the alias exists by then."], ["How would you filter on an aggregate?", "With HAVING, which runs after grouping."]] },
    { q: "A report returns different rows each time although the data did not change. Why?",
      weak: "The database is faulty.",
      strong: "It probably uses LIMIT with no ORDER BY, or orders by a column with ties. I order by the measure and then a unique key.",
      points: ["order not guaranteed", "unique tie-break"] },
  ],
  checked: {"source": "PostgreSQL documentation: SELECT and comparison functions", "url": "https://www.postgresql.org/docs/current/sql-select.html", "date": "24 December 2026"},
});
