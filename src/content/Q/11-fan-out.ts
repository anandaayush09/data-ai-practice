import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Many-to-many joins and fan-out",
  depth: "working",
  understand: {
    what: "Joining a table to another with several matching rows multiplies rows, so sums on the one side are counted repeatedly.",
    why: "It is the classic way a dashboard shows revenue that is too high.",
    how: "Know the grain of each table. Aggregate the many side to one row per key before joining.",
    when: "Check this whenever a join is followed by `SUM` or `COUNT`.",
    misleads: "The query runs without error and the number looks plausible.",
    code: `WITH p AS (SELECT order_id, SUM(paid) AS paid FROM payments GROUP BY order_id)
SELECT o.id, o.amount, p.paid
FROM orders o LEFT JOIN p ON p.order_id = o.id;`,
  },
  practice: [
    { kind: "sql", bug: true, setup: SHOP, prompt: "Total order amount and total paid for paid orders. The order total is too high. Fix it.",
      starter: `SELECT SUM(o.amount), SUM(p.paid)
FROM orders o JOIN payments p ON p.order_id = o.id
WHERE o.status = 'paid'`,
      solution: `WITH p AS (SELECT order_id, SUM(paid) paid FROM payments GROUP BY 1)
SELECT SUM(o.amount), SUM(p.paid) FROM orders o LEFT JOIN p ON p.order_id = o.id WHERE o.status = 'paid'` },
    { kind: "choice", prompt: "An assistant wrote this to report revenue per city. What would you check or change?", code: `SELECT c.city, SUM(o.amount)
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN items i ON i.order_id = o.id
GROUP BY c.city`, options: ["The items join repeats each order once per item, so amounts are counted more than once", "Cancelled and refunded orders are included", "GROUP BY cannot use a column from a joined table, so the city must be copied into orders first", "The join to items is not needed for this question"], answer: [0, 1, 3], why: "Always compare the total with `SELECT SUM(amount) FROM orders WHERE status = 'paid'`." },
  ],
  interview: [{ q: "Your revenue query is higher than finance's number. Why might that be?", weak: "Their number is probably out of date.",
    strong: "I would check for fan-out from a one-to-many join, then filters such as cancelled or refunded orders, date boundaries and time zones, and duplicates in the source. I compare row counts before and after each join and reconcile one small period line by line.",
    points: ["fan-out", "status filters", "date boundaries", "reconcile a small slice"] }],
  apply: [["E-commerce", "Orders joined to both items and payments."], ["HR", "Salary summed after joining to multiple skills."], ["Healthcare", "Visits counted once per diagnosis code."]],
  cards: [["What is the grain of a table?", "What one row represents."], ["How do you prevent fan-out?", "Aggregate the many side to the join key first."]],
  more: "Any dimensional modelling guide on grain.",
});
