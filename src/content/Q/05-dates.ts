import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Dates and time",
  depth: "working",
  understand: {
    what: "Databases can truncate, compare and subtract dates: `date_trunc`, `EXTRACT`, `interval` arithmetic.",
    why: "Monthly trends, cohorts and SLAs all depend on date logic.",
    how: "`date_trunc('month', d)::date` groups by month. Subtracting two dates gives days. `generate_series` builds a calendar so empty periods appear.",
    when: "Join to a calendar when a month with no sales must show as zero.",
    misleads: "Grouping only the data hides empty months. Timestamps stored in UTC shift a day when reported in local time.",
    code: `SELECT date_trunc('month', order_date)::date AS month, SUM(amount)
FROM orders GROUP BY 1 ORDER BY 1;`,
  },
  practice: [{ kind: "sql", setup: SHOP, ordered: true, prompt: "Paid revenue per month, as `month` (a date) and `revenue`, oldest first.",
    starter: "SELECT order_date, amount FROM orders", solution: `SELECT date_trunc('month', order_date)::date AS month, SUM(amount) AS revenue
FROM orders WHERE status = 'paid' GROUP BY 1 ORDER BY 1` },
    { kind: "sql", setup: SHOP, prompt: "For each customer with a paid order: `customer_id` and days from signup to first paid order.",
      starter: "SELECT customer_id, 0 FROM orders", solution: `SELECT c.id, MIN(o.order_date) - c.signup
FROM customers c JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
GROUP BY c.id, c.signup` }],
  interview: [{ q: "How would you show revenue for every month, including months with none?", weak: "GROUP BY month.",
    strong: "Generate the list of months with generate_series or a calendar table, left join the orders onto it, and use COALESCE to show zero. Grouping the orders alone cannot create a row for a month that has no orders.",
    points: ["calendar table", "left join from calendar", "COALESCE to zero"] }],
  apply: [["Customer support", "Hours from ticket opened to first reply."], ["Logistics", "Late deliveries per week."], ["Education", "Active learners per month."]],
  cards: [["How do you get the month of a date?", "`date_trunc('month', d)`."], ["Why use a calendar table?", "So periods with no data still appear."]],
  more: "PostgreSQL docs: date and time functions.",
});
