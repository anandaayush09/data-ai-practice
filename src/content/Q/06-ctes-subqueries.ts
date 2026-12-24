import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "CTEs and subqueries",
  depth: "working",
  understand: {
    what: "A CTE (`WITH name AS (...)`) names a step of a query. A subquery is a query nested inside another.",
    why: "They let you build a hard answer in checkable steps.",
    how: "Each CTE can read the ones before it. A correlated subquery refers to the outer row and runs per row logically.",
    when: "CTEs for multi-step logic; `EXISTS` for does-any-match questions.",
    alternatives: "A temporary table or view when the step is reused across queries.",
    misleads: "A long chain of CTEs reads well but can hide a grain change in the middle. Check row counts per step.",
    code: `WITH totals AS (
  SELECT customer_id, SUM(amount) AS total FROM orders
  WHERE status = 'paid' GROUP BY customer_id
)
SELECT * FROM totals WHERE total > (SELECT AVG(total) FROM totals);`,
  },
  practice: [{ kind: "sql", setup: SHOP, prompt: "Names and total paid amount of customers whose total is above the average customer total (among paying customers).",
    starter: "SELECT name, 0 FROM customers", solution: `WITH t AS (SELECT customer_id, SUM(amount) total FROM orders WHERE status='paid' GROUP BY 1)
SELECT c.name, t.total FROM t JOIN customers c ON c.id = t.customer_id
WHERE t.total > (SELECT AVG(total) FROM t)` }],
  interview: [{ q: "When do you use a CTE rather than a subquery?", weak: "CTEs are always faster.",
    strong: "Mainly for readability and reuse within one query, and for recursion. Performance is usually similar because modern planners inline them, though some cases materialise. I check the plan if it matters.",
    points: ["readability and reuse", "recursion", "not automatically faster"] }],
  apply: [["Banking", "Daily balances first, then accounts that dipped below a limit."], ["HR", "Scores per candidate first, then the top ones per role."], ["Developer tools", "Errors per release, then releases worse than average."]],
  cards: [["What is a correlated subquery?", "One that refers to columns of the outer query."], ["Can a CTE use an earlier CTE?", "Yes."]],
  more: "PostgreSQL docs: WITH queries.",
});
