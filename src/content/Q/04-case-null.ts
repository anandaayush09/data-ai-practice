import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "CASE and NULL handling",
  depth: "working",
  understand: {
    what: "`CASE` picks a value by condition. `NULL` means unknown, and comparisons with it are unknown, not true or false.",
    why: "NULL is behind many wrong filters and wrong averages.",
    how: "Test with `IS NULL`. `COALESCE(a, b)` takes the first non-null. `NULLIF(x, 0)` avoids divide-by-zero. Conditional aggregation puts a `CASE` or `FILTER` inside an aggregate.",
    when: "Use conditional aggregation to pivot categories into columns.",
    misleads: "`x NOT IN (subquery)` returns no rows if the subquery contains one NULL. `AVG` ignores NULLs, which may or may not be what you meant.",
    code: `SELECT customer_id,
       SUM(amount) FILTER (WHERE status = 'paid') AS paid,
       SUM(CASE WHEN status <> 'paid' THEN amount ELSE 0 END) AS lost
FROM orders GROUP BY customer_id;`,
  },
  practice: [
    { kind: "sql", setup: SHOP, prompt: "One row per city: city, count of customers who were referred, count who were not.",
      starter: "SELECT city FROM customers GROUP BY city", solution: `SELECT city,
  COUNT(*) FILTER (WHERE referrer_id IS NOT NULL),
  COUNT(*) FILTER (WHERE referrer_id IS NULL)
FROM customers GROUP BY city` },
    { kind: "sql", bug: true, setup: SHOP, prompt: "Find customers who have not referred anyone. This returns nothing. Why?",
      starter: `SELECT name FROM customers WHERE id NOT IN (SELECT referrer_id FROM customers)`,
      solution: `SELECT name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM customers x WHERE x.referrer_id = c.id)` },
  ],
  interview: [{ q: "Why can NOT IN return no rows unexpectedly?", weak: "It is a database bug.",
    strong: "If the list contains a NULL, each comparison with it is unknown, so no row can be proven absent and everything is filtered out. NOT EXISTS, or filtering NULLs out of the subquery, avoids it.",
    points: ["three-valued logic", "NULL in the list", "use NOT EXISTS"] }],
  apply: [["Banking", "Bucket transactions into low, medium and high risk."], ["Healthcare", "A missing result must not be averaged as zero."], ["E-commerce", "Completed and returned value side by side."]],
  cards: [["How do you avoid division by zero?", "`a / NULLIF(b, 0)`."], ["What is `NULL = NULL`?", "Unknown, so the row is not kept."]],
  more: "PostgreSQL docs: conditional expressions.",
});
