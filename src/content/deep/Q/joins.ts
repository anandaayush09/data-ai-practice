import { d, r } from '../../schema';
import { SHOP, STAFF } from '../../data';
export default d({
  teach: "A join builds new rows by pairing rows from two tables. Think of it as a loop: take each row on the left, find every row on the right that satisfies the `ON` condition, and output one row per pair.\n\n### The types\n- `INNER JOIN` outputs only the pairs.\n- `LEFT JOIN` also keeps left rows that found no partner, filling the right columns with `NULL`.\n- `RIGHT JOIN` is the mirror image; most people rewrite it as a left join.\n- `FULL JOIN` keeps unmatched rows from both sides, useful for reconciliation.\n- `CROSS JOIN` pairs every row with every row, used on purpose to build grids such as every month for every city.\n\n### Row counts are the test\nIf the right side has one row per key, a left join keeps the left row count. If it has many, rows multiply. Before joining, ask \"how many rows per key does each side have?\" and after joining, count.\n\n### ON against WHERE\nFor a left join, a condition in `ON` decides which right rows may match. A condition in `WHERE` runs after the join and removes rows, including the `NULL` ones you wanted to keep. So \"all customers, and their paid orders if any\" puts `status = 'paid'` in `ON`.\n\n### Finding what is missing\n`LEFT JOIN ... WHERE right.key IS NULL` returns left rows with no match. `NOT EXISTS` says the same thing and is often clearer. Avoid `NOT IN` with a subquery that can return `NULL`.\n\n### NULL keys never match\n`NULL = NULL` is not true, so rows with a missing key drop out of an inner join. If that matters, decide what a missing key means before you join, not after the totals look small.",
  example: { kind: "sql", setup: SHOP,
      code: r`SELECT c.name, COUNT(o.id) AS paid_orders, COALESCE(SUM(o.amount), 0) AS total
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
GROUP BY c.name
ORDER BY total DESC, c.name;`,
      output: "name | paid_orders | total\nAsha | 3 | 2300\nBilal | 2 | 1600\nChitra | 1 | 700\nDev | 0 | 0\nEsha | 0 | 0",
      steps: ["Each customer is paired with their paid orders only, because the status test is in `ON`.", "Dev has only a refunded order and Esha has none, so both keep one row of `NULL`s.", "`COUNT(o.id)` skips that `NULL`, giving 0 and not 1.", "`COALESCE` turns the empty sum into 0."] },
  practice: [
    { kind: "sql", prompt: "List each order `id` with the customer `name`.", setup: SHOP,
      starter: r`SELECT id FROM orders`,
      solution: r`SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id` },
    { kind: "sql", prompt: "List every department `name` with its number of employees as `people`, including departments with none.", setup: STAFF,
      starter: r`SELECT d.name, COUNT(*) AS people
FROM departments d JOIN employees e ON e.dept_id = d.id
GROUP BY d.name`,
      solution: r`SELECT d.name, COUNT(e.id) AS people
FROM departments d LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.name` },
    { kind: "sql", prompt: "This should list each employee with their manager's name, keeping the person with no manager. One person is lost. Fix it.", setup: STAFF, bug: true,
      starter: r`SELECT e.name, m.name AS manager
FROM employees e JOIN employees m ON m.id = e.manager_id`,
      solution: r`SELECT e.name, m.name AS manager
FROM employees e LEFT JOIN employees m ON m.id = e.manager_id` },
  ],
  held: { kind: "sql", prompt: "List the names of customers with no paid order.", setup: SHOP,
      starter: r`SELECT name FROM customers`,
      solution: r`SELECT c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'paid')` },
  interview: [
    { q: "Table A has 100 rows and table B has 50. How many rows can a LEFT JOIN return?",
      weak: "Always 100.",
      strong: "At least 100, and more if a key in A matches several rows in B. In the extreme, every row of A matches every row of B, giving 5,000.",
      points: ["at least the left count", "grows with duplicates"],
      followups: [["How would you check before joining?", "Group B by the join key and look for counts above one."], ["B has duplicates you do not want. What do you do?", "Reduce B to one row per key first, with an aggregate or ROW_NUMBER, after understanding why they exist."]] },
    { q: "LEFT JOIN with WHERE right.id IS NULL, NOT EXISTS or NOT IN?",
      weak: "They are identical.",
      strong: "The first two find rows without a match and handle NULLs well. NOT IN returns nothing if the subquery yields a NULL, so I avoid it.",
      points: ["both anti-joins", "NULL trap in NOT IN"] },
  ],
  checked: {"source": "PostgreSQL documentation: table expressions", "url": "https://www.postgresql.org/docs/current/queries-table-expressions.html", "date": "24 December 2026"},
});
