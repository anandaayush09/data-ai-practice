import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Running totals, moving averages, LAG and LEAD",
  depth: "working",
  understand: {
    what: "Window functions can look at previous and next rows and accumulate over a frame.",
    why: "Growth, trends and streaks come from these.",
    how: "`SUM(x) OVER (ORDER BY d)` is a running total. `LAG(x)` reads the previous row. `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` makes a 7-row window.",
    when: "Month-on-month growth: aggregate by month first, then `LAG`.",
    misleads: "With `ORDER BY` and no frame, the default frame includes all peer rows with the same value. A 7-row window is not 7 days if dates are missing.",
    code: `SELECT order_date, amount,
       SUM(amount) OVER (ORDER BY order_date, id) AS running,
       amount - LAG(amount) OVER (ORDER BY order_date, id) AS change
FROM orders WHERE status = 'paid';`,
  },
  practice: [{ kind: "sql", setup: SHOP, ordered: true, prompt: "Monthly paid revenue with growth from the previous month in percent, rounded to 1 decimal: `month`, `revenue`, `growth_pct` (NULL for the first).",
    starter: "SELECT 1", solution: `WITH m AS (SELECT date_trunc('month', order_date)::date AS month, SUM(amount) revenue FROM orders WHERE status='paid' GROUP BY 1)
SELECT month, revenue, ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) / LAG(revenue) OVER (ORDER BY month), 1)
FROM m ORDER BY month` }],
  interview: [{ q: "How do you compute month-on-month growth in SQL?", weak: "Subtract the months.",
    strong: "Aggregate to one row per month, then use LAG over month order to fetch the previous value and divide the difference by it, guarding against zero. If months can be missing I join a calendar first, otherwise LAG compares non-adjacent months.",
    points: ["aggregate first", "LAG", "divide by previous", "missing months and zero"] }],
  apply: [["Banking", "Running account balance."], ["Logistics", "Seven-day average of late deliveries."], ["Education", "Change in score since the last test."]],
  cards: [["What does LEAD do?", "Reads a value from a following row."], ["How do you define a 7-row moving window?", "`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`."]],
  more: "PostgreSQL docs: window function calls.",
});
