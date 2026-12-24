import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "SELECT, WHERE and ORDER BY",
  depth: "working",
  understand: {
    what: "`SELECT` chooses columns, `FROM` names the table, `WHERE` keeps rows, `ORDER BY` sorts and `LIMIT` trims.",
    why: "Every analysis starts here, and interviewers expect no hesitation.",
    how: "Logically the database reads `FROM`, then `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`, `LIMIT`. That is why a column alias cannot be used in `WHERE`.",
    when: "Use `IN`, `BETWEEN` and `LIKE` for readable filters.",
    misleads: "Without `ORDER BY` the row order is not guaranteed. `BETWEEN` on timestamps silently drops most of the last day.",
    code: `SELECT id, amount FROM orders
WHERE status = 'paid' AND amount >= 500
ORDER BY amount DESC, id
LIMIT 3;`,
  },
  practice: [{ kind: "sql", setup: SHOP, ordered: true, prompt: "Show `id` and `amount` of paid orders placed in February or March 2026, largest first.",
    starter: "SELECT id, amount FROM orders", solution: `SELECT id, amount FROM orders
WHERE status = 'paid' AND order_date >= '2026-02-01' AND order_date < '2026-04-01'
ORDER BY amount DESC`, hint: "A half-open range: on or after 1 February and before 1 April." }],
  interview: [{ q: "In what order does a database logically evaluate a query?", weak: "Top to bottom, starting with SELECT.",
    strong: "FROM and joins, WHERE, GROUP BY, HAVING, SELECT including window functions, DISTINCT, ORDER BY, then LIMIT. It explains why WHERE cannot use a select alias or a window result, and why HAVING can use aggregates.",
    points: ["FROM first", "WHERE before GROUP BY", "SELECT after HAVING", "a consequence"] }],
  apply: [["E-commerce", "Orders awaiting dispatch for one city."], ["Healthcare", "Appointments in a date range for one doctor."], ["Banking and fraud", "Large transactions since midnight, newest first."]],
  cards: [["Why can a select alias not be used in WHERE?", "WHERE is evaluated before SELECT."], ["How do you filter a date range safely?", "`>= start AND < next_day_after_end`."]],
  more: "PostgreSQL tutorial: queries. pgexercises.com, Basic.",
});
