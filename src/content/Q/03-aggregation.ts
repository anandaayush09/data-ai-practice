import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "GROUP BY, aggregates and HAVING",
  depth: "working",
  understand: {
    what: "`GROUP BY` turns many rows into one per group; `COUNT`, `SUM`, `AVG`, `MIN`, `MAX` summarise each group. `HAVING` filters groups.",
    why: "Most business questions are totals per something.",
    how: "Every selected column is either grouped or aggregated. `COUNT(*)` counts rows, `COUNT(col)` skips NULLs, `COUNT(DISTINCT col)` counts unique values.",
    when: "`WHERE` filters rows before grouping, `HAVING` filters after.",
    misleads: "An average of averages is not the overall average when group sizes differ.",
    code: `SELECT city, COUNT(*) AS customers
FROM customers
GROUP BY city
HAVING COUNT(*) > 1;`,
  },
  practice: [{ kind: "sql", setup: SHOP, ordered: true, prompt: "For customers with at least 2 paid orders: `customer_id`, number of paid orders, total amount. Highest total first.",
    starter: "SELECT customer_id FROM orders GROUP BY customer_id", solution: `SELECT customer_id, COUNT(*), SUM(amount) FROM orders
WHERE status = 'paid'
GROUP BY customer_id
HAVING COUNT(*) >= 2
ORDER BY SUM(amount) DESC` }],
  interview: [{ q: "COUNT(*), COUNT(column) and COUNT(DISTINCT column): when do they differ?", weak: "They all count rows.",
    strong: "COUNT(*) counts every row. COUNT(column) ignores rows where it is NULL. COUNT(DISTINCT column) also removes duplicates. After a left join the difference matters: COUNT(*) gives 1 for a customer with no orders, COUNT(o.id) gives 0.",
    points: ["NULL handling", "duplicates", "left join example"] }],
  apply: [["Customer support", "Tickets per agent, only those above a threshold."], ["Travel", "Revenue per route."], ["Cybersecurity", "Addresses with more than ten failed logins."]],
  cards: [["WHERE or HAVING for a condition on SUM?", "HAVING."], ["What does COUNT(col) skip?", "NULLs."]],
  more: "PostgreSQL docs: aggregate functions.",
});
