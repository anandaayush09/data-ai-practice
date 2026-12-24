import { d, r } from '../../schema';
import { EVENTS, SHOP } from '../../data';
export default d({
  teach: "Dates cause more silent errors than any other type, because a wrong boundary still returns a plausible number.\n\n### Types\nA `date` is a calendar day. A `timestamp` is a day and a time with no time zone. A `timestamptz` is a moment in time, shown in the session's time zone. If users in India and a server in UTC disagree about which day an order belongs to, this difference is why.\n\n### Cutting dates into periods\n`date_trunc('month', d)` returns the first moment of the month, which is ideal for grouping because it keeps the year. `EXTRACT(MONTH FROM d)` returns just 1 to 12, so March 2025 and March 2026 would be added together. Use `EXTRACT` for seasonality, `date_trunc` for a timeline.\n\n### Arithmetic\nSubtracting two dates gives a number of days. Adding an `interval` moves a date: `d + interval '1 month'`. Month arithmetic is not fixed length, so \"30 days ago\" and \"one month ago\" differ.\n\n### Ranges\nAlways write `d >= start AND d < end_exclusive`. It works for every type and lets an index be used. Wrapping the column in a function, as in `date_trunc('month', d) = ...`, usually stops an ordinary index from helping.\n\n### Missing periods\nGrouping by month lists only months that have rows. A month with no sales disappears, and a line chart then joins its neighbours as if nothing happened. Build the calendar first with `generate_series`, then left join the data to it.\n\n### Half-finished periods\nThis month's total is always lower on the 5th than last month's full total. Compare the same number of days, or exclude the incomplete period and say that you did.",
  example: { kind: "sql", setup: SHOP,
      code: r`SELECT m::date AS month,
       COUNT(o.id) AS orders,
       COALESCE(SUM(o.amount), 0) AS revenue
FROM generate_series(date '2026-01-01', date '2026-04-01', interval '1 month') AS m
LEFT JOIN orders o
  ON o.order_date >= m AND o.order_date < m + interval '1 month' AND o.status = 'paid'
GROUP BY m
ORDER BY m;`,
      output: "month | orders | revenue\n2026-01-01 | 2 | 1700\n2026-02-01 | 2 | 1000\n2026-03-01 | 2 | 1900\n2026-04-01 | 0 | 0",
      steps: ["`generate_series` creates one row per month, whether or not anything sold.", "The half-open range attaches each order to exactly one month.", "April has no orders and still appears, with zero."] },
  practice: [
    { kind: "sql", prompt: "Show the `id` of orders placed in February 2026.", setup: SHOP,
      starter: r`SELECT id FROM orders`,
      solution: r`SELECT id FROM orders WHERE order_date >= '2026-02-01' AND order_date < '2026-03-01'` },
    { kind: "sql", prompt: "Show `name` and `days_since`, the days from signup to 1 April 2026, longest first.", setup: SHOP, ordered: true,
      starter: r`SELECT name, 0 AS days_since FROM customers`,
      solution: r`SELECT name, date '2026-04-01' - signup AS days_since FROM customers ORDER BY days_since DESC` },
    { kind: "sql", prompt: "This should count events per day, but it adds together the same weekday number from different dates. Return `day` (a date) and `events`, oldest first.", setup: EVENTS, ordered: true, bug: true,
      starter: r`SELECT EXTRACT(DOW FROM at) AS day, COUNT(*) AS events FROM events GROUP BY 1 ORDER BY 1`,
      solution: r`SELECT at::date AS day, COUNT(*) AS events FROM events GROUP BY 1 ORDER BY 1` },
  ],
  held: { kind: "sql", prompt: "Count orders per month as `month` (first day, a date) and `orders`, oldest first.", setup: SHOP, ordered: true,
      starter: r`SELECT EXTRACT(MONTH FROM order_date) AS month, COUNT(*) AS orders FROM orders GROUP BY 1 ORDER BY 1`,
      solution: r`SELECT date_trunc('month', order_date)::date AS month, COUNT(*) AS orders FROM orders GROUP BY 1 ORDER BY 1` },
  interview: [
    { q: "Your daily totals do not match the finance report by a few orders each day. What would you check?",
      weak: "Finance is probably wrong.",
      strong: "The time zone used to cut the day, whether the boundary is inclusive, and which date column is used: ordered, paid or shipped. I would compare the rows for one day.",
      points: ["time zone", "boundary and date column"],
      followups: [["How do you group a UTC timestamp by Indian days?", "Convert first, for example at AT TIME ZONE Asia/Kolkata on a timestamptz, then truncate."], ["How would you find the differing rows?", "Pull both lists of ids for one day and take the difference each way."]] },
    { q: "Month-on-month, this month is down 80 percent. What is your first thought?",
      weak: "The business is in trouble.",
      strong: "The month is probably incomplete. I compare the same days of each month before looking for causes.",
      points: ["partial period", "like for like"] },
  ],
  checked: {"source": "PostgreSQL documentation: date and time functions", "url": "https://www.postgresql.org/docs/current/functions-datetime.html", "date": "24 December 2026"},
});
