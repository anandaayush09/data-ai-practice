import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Cohorts and retention",
  depth: "working",
  level: { ai: 1 },
  types: ["product"],
  understand: {
    what: "A cohort groups users by when they started. Retention is the share of a cohort still active after each period.",
    why: "It separates real improvement from growth in new users.",
    how: "Find each user's first month, list their active months, compute months since start, then divide active users by cohort size.",
    when: "Product and subscription questions about whether users come back.",
    misleads: "Recent cohorts have had less time, so comparing their totals with old ones is unfair. Overall retention can rise while every cohort falls.",
    code: `WITH first AS (SELECT customer_id, date_trunc('month', MIN(order_date)) AS cohort FROM orders GROUP BY 1)
SELECT cohort, COUNT(*) FROM first GROUP BY 1 ORDER BY 1;`,
  },
  practice: [{ kind: "sql", setup: SHOP, ordered: true, prompt: "For paid orders: `cohort` (date of first month), `month_no` (0, 1, 2 …), `active` customers. Sort by cohort then month_no.",
    starter: "SELECT 1", solution: `WITH a AS (SELECT DISTINCT customer_id, date_trunc('month', order_date)::date m FROM orders WHERE status='paid'),
f AS (SELECT customer_id, MIN(m) cohort FROM a GROUP BY 1)
SELECT f.cohort, ((EXTRACT(YEAR FROM a.m)-EXTRACT(YEAR FROM f.cohort))*12 + EXTRACT(MONTH FROM a.m)-EXTRACT(MONTH FROM f.cohort))::int, COUNT(*)
FROM a JOIN f USING (customer_id) GROUP BY 1,2 ORDER BY 1,2` }],
  interview: [{ q: "How would you measure monthly retention?", weak: "Active users this month divided by last month.",
    strong: "I define what active means, group users by their first month, and for each cohort compute the share active N months later. That keeps new-user growth from hiding churn, and I mark cells that are not complete yet.",
    points: ["define active", "cohort by first period", "share after N periods", "incomplete periods"] }],
  apply: [["Education", "Learners returning after the first week."], ["Banking", "Accounts still transacting after three months."], ["Travel", "Customers booking again within a year."]],
  cards: [["What is a cohort?", "A group that started in the same period."], ["Why can a recent cohort look worse?", "It has had less time to return."]],
  more: "Search for cohort analysis in SQL; practise on the Olist data.",
});
