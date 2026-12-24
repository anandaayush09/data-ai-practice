import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Joins",
  depth: "working",
  understand: {
    what: "A join combines rows from two tables that match a condition. `INNER` keeps matches; `LEFT` keeps every left row and fills `NULL` where nothing matches; `FULL` keeps both sides.",
    why: "Real data is spread over tables. Join mistakes are the most common source of wrong numbers.",
    how: "Each left row pairs with every matching right row, so one order with two items appears twice.",
    when: "`LEFT JOIN` when the question includes those with nothing, such as customers without orders.",
    misleads: "A condition on the right table in `WHERE` removes the unmatched rows and quietly turns a left join into an inner join. Put it in `ON`.",
    code: `SELECT c.name, o.id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid';`,
  },
  practice: [
    { kind: "sql", setup: SHOP, prompt: "List the names of customers who have never placed any order.",
      starter: "SELECT name FROM customers", solution: `SELECT c.name FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL` },
    { kind: "sql", bug: true, setup: SHOP, prompt: "This should show every customer with their number of paid orders, including zero. Find the bug.",
      starter: `SELECT c.name, COUNT(o.id)
FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'paid'
GROUP BY c.name`,
      solution: `SELECT c.name, COUNT(o.id)
FROM customers c LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
GROUP BY c.name` },
  ],
  interview: [{ q: "Difference between a filter in ON and in WHERE for a LEFT JOIN?", weak: "They are the same, it is style.",
    strong: "ON decides which right rows match, so unmatched left rows stay with NULLs. WHERE runs after the join, so a condition on a right column removes those NULL rows and the result behaves like an inner join.",
    points: ["ON happens during matching", "WHERE after", "NULL rows are dropped"] }],
  apply: [["HR and recruiting", "Open roles with no applicants yet."], ["Education", "Students who did not submit."], ["Logistics", "Shipments with no delivery scan."]],
  cards: [["How do you find rows with no match?", "`LEFT JOIN` then `WHERE right.key IS NULL`, or `NOT EXISTS`."], ["What does a join do to row counts with one-to-many data?", "Repeats the one side once per match."]],
  more: "pgexercises.com, Joins.",
});
