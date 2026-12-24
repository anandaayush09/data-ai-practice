import { d, r } from '../../schema';
import { SHOP, STAFF } from '../../data';
export default d({
  teach: "A subquery is a query inside another. A common table expression, written `WITH name AS (...)`, gives that inner query a name before you use it.\n\n### Kinds of subquery\n- A scalar subquery returns one value: `WHERE amount > (SELECT AVG(amount) FROM orders)`.\n- A table subquery sits in `FROM` and needs a name.\n- A correlated subquery refers to the outer row, and is conceptually run once per row. `EXISTS` is the common case.\n\n### Why CTEs\nThey let you write a query as steps: clean, then aggregate, then compare. Each step can be run alone to check it, which is the best debugging tool in SQL. Name them for what they hold, such as `paid_orders` or `monthly`, not `t1`.\n\n### Performance\nA CTE is not automatically faster or slower. PostgreSQL can merge a simple CTE that is referenced once into the main query. You can force it either way with `MATERIALIZED` or `NOT MATERIALIZED`. Other databases behave differently, so read the plan rather than guessing.\n\n### A two-level question\n\"Customers who spend more than the average customer\" needs two levels: total per customer, then the average of those totals. Comparing each order with the average order answers a different question. Writing the steps as CTEs makes the grain of each one visible.\n\n### Recursive CTEs\n`WITH RECURSIVE` walks hierarchies such as a reporting chain: a starting query, then a step that joins back to the rows found so far, until nothing new appears. Protect against cycles in messy data by stopping at a maximum depth.\n\n### A check that pays off\nAfter each step, ask how many rows it should have and count them. Most wrong answers show up at that moment.",
  example: { kind: "sql", setup: SHOP,
      code: r`WITH totals AS (
  SELECT customer_id, SUM(amount) AS total
  FROM orders WHERE status = 'paid'
  GROUP BY customer_id
), average AS (
  SELECT AVG(total) AS avg_total FROM totals
)
SELECT t.customer_id, t.total, ROUND(a.avg_total) AS average
FROM totals t CROSS JOIN average a
ORDER BY t.total DESC;`,
      output: "customer_id | total | average\n1 | 2300 | 1533\n2 | 1600 | 1533\n3 | 700 | 1533",
      steps: ["`totals` has one row per paying customer.", "`average` is one row: the mean of those totals, not of single orders.", "`CROSS JOIN` puts that one number beside every customer so it can be compared."] },
  practice: [
    { kind: "sql", prompt: "Show `id` and `amount` of orders above the average order amount, using a subquery.", setup: SHOP,
      starter: r`SELECT id, amount FROM orders`,
      solution: r`SELECT id, amount FROM orders WHERE amount > (SELECT AVG(amount) FROM orders)` },
    { kind: "sql", prompt: "Show the `name` and `salary` of employees paid more than the average of their own department.", setup: STAFF,
      starter: r`SELECT name, salary FROM employees WHERE salary > (SELECT AVG(salary) FROM employees)`,
      solution: r`WITH dept AS (SELECT dept_id, AVG(salary) AS avg_salary FROM employees GROUP BY dept_id)
SELECT e.name, e.salary FROM employees e JOIN dept d ON d.dept_id = e.dept_id
WHERE e.salary > d.avg_salary` },
    { kind: "sql", prompt: "List everyone under employee 1 at any depth, including indirect reports: column `name`.", setup: STAFF,
      starter: r`SELECT name FROM employees WHERE manager_id = 1`,
      solution: r`WITH RECURSIVE under AS (
  SELECT id, name FROM employees WHERE manager_id = 1
  UNION ALL
  SELECT e.id, e.name FROM employees e JOIN under u ON e.manager_id = u.id
)
SELECT name FROM under` },
  ],
  held: { kind: "sql", prompt: "Show the `city` whose paid orders total is highest.", setup: SHOP,
      starter: r`SELECT city FROM customers`,
      solution: r`WITH t AS (
  SELECT c.city, SUM(o.amount) AS total FROM customers c JOIN orders o ON o.customer_id = c.id
  WHERE o.status = 'paid' GROUP BY c.city
)
SELECT city FROM t WHERE total = (SELECT MAX(total) FROM t)` },
  interview: [
    { q: "Is a CTE slower than a subquery?",
      weak: "Yes, CTEs are always slower.",
      strong: "It depends on the database and version. PostgreSQL can inline a simple single-use CTE; a materialised one computes once, which helps when reused and hurts if a filter cannot be pushed in. I check the plan.",
      points: ["it depends", "check the plan"],
      followups: [["When would you force materialisation?", "An expensive result used several times."], ["How do you see what happened?", "EXPLAIN ANALYZE shows whether there is a CTE scan and where time goes."]] },
    { q: "What is a correlated subquery and when is it a problem?",
      weak: "A subquery with a join.",
      strong: "One that refers to the current outer row, so it is logically evaluated per row. It is fine with EXISTS and an index, but a per-row aggregate on a large table is often better as a join to a grouped result.",
      points: ["refers to outer row", "alternative when slow"] },
  ],
  checked: {"source": "PostgreSQL documentation: WITH queries", "url": "https://www.postgresql.org/docs/current/queries-with.html", "date": "24 December 2026"},
});
