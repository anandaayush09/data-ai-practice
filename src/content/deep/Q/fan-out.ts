import { d, r } from '../../schema';
import { SHOP } from '../../data';
export default d({
  teach: "A fan-out happens when a join repeats rows that you then add up. It is the most common way a believable, wrong revenue number gets made.\n\n### How it happens\nOne order has two items and two payments. Joining orders to both gives 2 x 2 = 4 rows. Summing the order amount now counts it four times; summing payments counts each payment twice. Nothing errors.\n\n### How to spot it\nCount rows before and after each join. Check whether the join key is unique on the other side. Compare the total after the join with the total from the single base table. They should be equal unless the join is meant to filter.\n\n### How to fix it\nBring each many-side table to the grain you need before joining: aggregate items to one row per order in a CTE, do the same for payments, then join the two summaries to orders. Every join is then one to one.\n\n`SUM(DISTINCT amount)` is not a fix. It removes equal values, so two different orders of the same amount become one.\n\n### Filtering by the many side\nTo keep orders that contain a pen, use `EXISTS` and not a join. A join returns the order once per matching item; `EXISTS` returns it once.\n\n### Averages fan out too\nAn average over a fanned-out result weights each order by its number of rows, so big baskets count more. The number looks reasonable and is wrong.\n\n### In BI tools\nThe same trap appears as a many-to-many relationship in a model. Keep one fact table per grain, and join facts only through shared dimensions, never directly to each other.",
  example: { kind: "sql", setup: SHOP,
      code: r`SELECT 'orders alone' AS how, SUM(amount) AS total
FROM orders WHERE status = 'paid'
UNION ALL
SELECT 'joined to items', SUM(o.amount)
FROM orders o JOIN items i ON i.order_id = o.id
WHERE o.status = 'paid'
UNION ALL
SELECT 'joined to payments', SUM(o.amount)
FROM orders o JOIN payments p ON p.order_id = o.id
WHERE o.status = 'paid';`,
      output: "how | total\norders alone | 4600\njoined to items | 6100\njoined to payments | 5300",
      steps: ["The first line is the true paid total.", "Joining items repeats any order with two products.", "Joining payments repeats the order that was paid in two parts.", "Same column, same filter, three different totals."] },
  practice: [
    { kind: "sql", prompt: "Return `order_id` and `lines`, the number of item rows, for orders with more than one.", setup: SHOP,
      starter: r`SELECT order_id, 1 AS lines FROM items`,
      solution: r`SELECT order_id, COUNT(*) AS lines FROM items GROUP BY order_id HAVING COUNT(*) > 1` },
    { kind: "sql", prompt: "Return in one row the paid order total as `ordered` and the money received for those orders as `received`.", setup: SHOP,
      starter: r`SELECT SUM(o.amount) AS ordered, SUM(p.paid) AS received
FROM orders o JOIN payments p ON p.order_id = o.id WHERE o.status = 'paid'`,
      solution: r`WITH pay AS (SELECT order_id, SUM(paid) AS paid FROM payments GROUP BY order_id)
SELECT SUM(o.amount) AS ordered, SUM(pay.paid) AS received
FROM orders o LEFT JOIN pay ON pay.order_id = o.id WHERE o.status = 'paid'` },
    { kind: "sql", prompt: "This should total the paid orders that include a pen, column `total`. Orders with several pen lines or payments would be counted more than once. Use a form that cannot fan out.", setup: SHOP, bug: true,
      starter: r`SELECT SUM(o.amount) AS total
FROM orders o JOIN items i ON i.order_id = o.id
WHERE o.status = 'paid'`,
      solution: r`SELECT SUM(amount) AS total FROM orders o
WHERE status = 'paid' AND EXISTS (SELECT 1 FROM items i WHERE i.order_id = o.id AND i.product = 'pen')` },
  ],
  held: { kind: "choice", prompt: "An order of 500 has 3 item rows and 2 payment rows. You join all three tables and sum the order amount. What do you get?",
      options: ["3000", "1500", "1000", "500"],
      answer: [0], why: "Three items times two payments is six rows, each carrying 500." },
  interview: [
    { q: "How do you make sure a join has not inflated a total?",
      weak: "Check the number looks sensible.",
      strong: "Check uniqueness of the join key, compare row counts and the sum with the base table, and aggregate the many side first. I keep that comparison as a test.",
      points: ["key uniqueness", "compare with base", "pre-aggregate"],
      followups: [["Why not SUM(DISTINCT)?", "It collapses genuinely equal amounts from different orders."], ["Where would you put the check in a pipeline?", "As a test on the model that the grain is unique, run on every load."]] },
    { q: "When is a many-to-many join correct?",
      weak: "Never.",
      strong: "When the pairs themselves are what I want, such as students and courses for an enrolment list. It is wrong when I then sum a column from either side.",
      points: ["pairs are the grain", "no summing of repeated columns"] },
  ],
  checked: {"source": "PostgreSQL documentation: table expressions", "url": "https://www.postgresql.org/docs/current/queries-table-expressions.html", "date": "24 December 2026"},
});
