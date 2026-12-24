import { d, r } from '../../schema';
import { SHOP, STAFF } from '../../data';
export default d({
  teach: "The same `OVER` clause can total, average and look sideways along an ordered series.\n\n### Running totals and frames\n`SUM(amount) OVER (ORDER BY day)` gives a running total. It works because an `ORDER BY` inside a window sets a default frame: from the start of the partition to the current row. There is a catch. That default is a `RANGE` frame, so rows that tie on the sort column are all included together. For a strict row-by-row total, write `ROWS UNBOUNDED PRECEDING` or sort by something unique.\n\n### Moving averages\n`AVG(x) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)` averages seven rows. Seven rows is seven days only if every day is present. Fill gaps first. The first six values average fewer rows, so mark or drop them.\n\n### Looking back and forward\n`LAG(x)` reads the previous row and `LEAD(x)` the next one, within the partition. Month-on-month growth is `(x - LAG(x)) / LAG(x)`. The first row has no previous value and gives `NULL`, which is correct: do not turn it into zero growth.\n\n### Share of total\n`amount / SUM(amount) OVER ()` divides each row by the grand total. Add `PARTITION BY city` for share within a city. No join back to a totals query is needed.\n\n### Order of operations\nGroup first, then window. To show monthly revenue with a running total, aggregate to months in a CTE and apply the window to that result. Applying it to raw orders gives one row per order instead.\n\n### Check it\nThe last value of a running total must equal the plain total. It takes one query and catches filter and frame mistakes.",
  example: { kind: "sql", setup: SHOP,
      code: r`WITH monthly AS (
  SELECT date_trunc('month', order_date)::date AS month, SUM(amount) AS revenue
  FROM orders WHERE status = 'paid'
  GROUP BY 1
)
SELECT month, revenue,
       SUM(revenue) OVER (ORDER BY month) AS running,
       revenue - LAG(revenue) OVER (ORDER BY month) AS change,
       ROUND(100.0 * revenue / SUM(revenue) OVER (), 1) AS share_pct
FROM monthly
ORDER BY month;`,
      output: "month | revenue | running | change | share_pct\n2026-01-01 | 1700 | 1700 | NULL | 37\n2026-02-01 | 1000 | 2700 | -700 | 21.7\n2026-03-01 | 1900 | 4600 | 900 | 41.3",
      steps: ["The CTE reduces orders to one row per month.", "The running total grows month by month and ends at the grand total.", "`LAG` has nothing before January, so the first change is `NULL`.", "`SUM(revenue) OVER ()` is the whole total, used for the share."] },
  practice: [
    { kind: "sql", prompt: "Return `id`, `amount` and `running`, a running total of all orders by `id`.", setup: SHOP, ordered: true,
      starter: r`SELECT id, amount, amount AS running FROM orders ORDER BY id`,
      solution: r`SELECT id, amount, SUM(amount) OVER (ORDER BY id) AS running FROM orders ORDER BY id` },
    { kind: "sql", prompt: "For each customer's paid orders return `customer_id`, `id` and `gap`, days since that customer's previous paid order (NULL for the first). Sort by customer and id.", setup: SHOP, ordered: true,
      starter: r`SELECT customer_id, id, 0 AS gap FROM orders WHERE status = 'paid' ORDER BY customer_id, id`,
      solution: r`SELECT customer_id, id, order_date - LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS gap
FROM orders WHERE status = 'paid' ORDER BY customer_id, id` },
    { kind: "sql", prompt: "This running total of salaries by `dept_id` jumps by whole departments. Make it add one employee at a time, ordered by `dept_id` then `id`. Return `id`, `running`, ordered the same way, for people with a department.", setup: STAFF, ordered: true, bug: true, hint: "Rows that tie on the sort column share a frame.",
      starter: r`SELECT id, SUM(salary) OVER (ORDER BY dept_id) AS running
FROM employees WHERE dept_id IS NOT NULL ORDER BY dept_id, id`,
      solution: r`SELECT id, SUM(salary) OVER (ORDER BY dept_id, id) AS running
FROM employees WHERE dept_id IS NOT NULL ORDER BY dept_id, id` },
  ],
  held: { kind: "sql", prompt: "Return `id` and `share`, each paid order's percentage of all paid revenue, rounded to 1 decimal.", setup: SHOP,
      starter: r`SELECT id, amount AS share FROM orders WHERE status = 'paid'`,
      solution: r`SELECT id, ROUND(100.0 * amount / SUM(amount) OVER (), 1) AS share FROM orders WHERE status = 'paid'` },
  interview: [
    { q: "How would you compute a 7-day moving average of daily sales?",
      weak: "AVG with a GROUP BY week.",
      strong: "Aggregate to one row per day including zero days, then AVG over ROWS BETWEEN 6 PRECEDING AND CURRENT ROW, and flag the first six as partial.",
      points: ["fill missing days", "the frame", "partial start"],
      followups: [["What if a day is missing?", "Seven rows would span more than seven days, so I join to a date series first."], ["Why not a RANGE frame?", "With an interval offset it works on real dates and is a good alternative where supported."]] },
    { q: "What is the default window frame when you add ORDER BY?",
      weak: "The whole partition.",
      strong: "From the start of the partition to the current row, including rows tied with it, because it is a RANGE frame. Without ORDER BY the frame is the whole partition.",
      points: ["up to current peers", "whole partition without order"] },
  ],
  checked: {"source": "PostgreSQL documentation: window functions tutorial", "url": "https://www.postgresql.org/docs/current/tutorial-window.html", "date": "24 December 2026"},
});
