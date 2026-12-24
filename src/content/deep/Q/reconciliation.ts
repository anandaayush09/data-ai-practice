import { d, r } from '../../schema';
import { SHOP } from '../../data';
export default d({
  teach: "A number is not finished until it has been checked a second way. Reconciliation means comparing your figure with an independent source and explaining every difference.\n\n### Pick the comparison\nGood second sources are a different table that records the same money, such as payments against orders; the same data summed another way; a finance report; or a count from the source system. Running the same query twice proves nothing.\n\n### Compare totals, then drill\nStart with one total. If it differs, split by day, then by status or country, until you find where. Then compare row by row with a `FULL JOIN` on the key, which shows rows missing on either side and rows with different values.\n\n### The usual causes\nDifferent date columns or time zones. Different statuses included, such as refunds or cancellations. Tax or shipping in one and not the other. Duplicates, fan-out, late-arriving rows, and currency conversion on different dates.\n\n### Tolerances\nDecide in advance what difference is acceptable and why, for example rounding to the nearest unit. \"Close enough\" chosen after seeing the gap is not a check.\n\n### Checking AI-written SQL\nRead the joins and count rows after each. Confirm the filters match the definition. Check the date boundaries. Test on a small case where you know the answer. A query that runs and returns a plausible figure has passed none of these.\n\n### Write it down\nRecord what you compared, the difference, the explained part and the unexplained part. An unexplained gap is a finding, and saying so is better than forcing a match.",
  example: { kind: "sql", setup: SHOP,
      code: r`SELECT o.id, o.amount,
       COALESCE(SUM(p.paid), 0) AS received,
       o.amount - COALESCE(SUM(p.paid), 0) AS gap
FROM orders o
LEFT JOIN payments p ON p.order_id = o.id
WHERE o.status = 'paid'
GROUP BY o.id, o.amount
ORDER BY gap DESC, o.id;`,
      output: "id | amount | received | gap\n107 | 1500 | 1400 | 100\n101 | 500 | 500 | 0\n102 | 1200 | 1200 | 0\n103 | 300 | 300 | 0\n105 | 700 | 700 | 0\n106 | 400 | 400 | 0",
      steps: ["Each paid order is compared with all its payments.", "`LEFT JOIN` keeps an order with no payment at all.", "Only one order has a gap; the order paid in two parts matches once summed."] },
  practice: [
    { kind: "sql", prompt: "Return the `id` of orders that have no payment row.", setup: SHOP,
      starter: r`SELECT id FROM orders`,
      solution: r`SELECT o.id FROM orders o LEFT JOIN payments p ON p.order_id = o.id WHERE p.order_id IS NULL` },
    { kind: "sql", prompt: "Return one row with `orders_total` (paid orders), `payments_total` (all payments) and `difference`.", setup: SHOP,
      starter: r`SELECT 0 AS orders_total, 0 AS payments_total, 0 AS difference`,
      solution: r`SELECT a.t AS orders_total, b.t AS payments_total, a.t - b.t AS difference
FROM (SELECT SUM(amount) AS t FROM orders WHERE status = 'paid') a,
     (SELECT SUM(paid) AS t FROM payments) b` },
    { kind: "sql", prompt: "This compares two daily feeds but loses rows present in only one. Return `id`, `a`, `b` for every id that differs or is missing.", setup: r`CREATE TABLE left_feed(id int, a int); INSERT INTO left_feed VALUES (1,10),(2,20),(3,30);
CREATE TABLE right_feed(id int, b int); INSERT INTO right_feed VALUES (1,10),(2,25),(4,40);`, bug: true,
      starter: r`SELECT l.id, l.a, r.b FROM left_feed l JOIN right_feed r ON r.id = l.id WHERE l.a <> r.b`,
      solution: r`SELECT COALESCE(l.id, r.id) AS id, l.a, r.b
FROM left_feed l FULL JOIN right_feed r ON r.id = l.id
WHERE l.a IS DISTINCT FROM r.b` },
  ],
  held: { kind: "choice", prompt: "Which is the strongest check of a monthly revenue query?",
      options: ["Compare with payments received, explaining refunds and timing", "Run the query again tomorrow and confirm the total has not moved", "Check that the total is close to the figure shown last month", "Ask a colleague to read the SQL and confirm the joins look right"],
      answer: [0], why: "It is an independent record of the same money." },
  interview: [
    { q: "An AI assistant gave you a revenue query. What do you check before using it?",
      weak: "That it runs without errors.",
      strong: "The grain after each join, the statuses and date boundaries against the definition, NULL handling, and a reconciliation with an independent total on one month.",
      points: ["joins and grain", "filters and dates", "independent total"],
      followups: [["The total is 2 percent higher than finance. Next step?", "Break both down by day and status until the differing rows appear."], ["You cannot explain 0.3 percent. What do you say?", "I report it as unexplained, say its size and whether it affects the decision."]] },
    { q: "What decision does your number change?",
      weak: "That is for the business to say.",
      strong: "I say it: for example, above this level we restock early, below it we do not. If no decision changes, the precision I am chasing may not matter.",
      points: ["a concrete decision", "precision needed"] },
  ],
  checked: {"source": "PostgreSQL documentation: table expressions (FULL JOIN)", "url": "https://www.postgresql.org/docs/current/queries-table-expressions.html", "date": "24 December 2026"},
});
