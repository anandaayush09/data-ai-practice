import { d, r } from '../../schema';
import { SHOP } from '../../data';
export default d({
  teach: "A cohort is a group that started in the same period, such as everyone whose first order was in January. Retention asks what share of that group came back in later periods. It shows whether a product keeps people, which a total of active users hides.\n\n### Three steps\n1. For each user, find the first period: the minimum date, cut to the month.\n2. For each activity, work out how many periods after the first it happened.\n3. Count distinct users per cohort and period number, and divide by the cohort size.\n\nMonth 0 is the starting month, so it is always 100 percent. If it is not, something is wrong.\n\n### Month numbers\nCount whole calendar months: `(year difference) x 12 + month difference`. Dividing a number of days by 30 drifts and puts some activity in the wrong column.\n\n### Definitions that change the answer\nWhat counts as active: a visit, an order, a paid order? Is retention \"came back in that month\" or \"came back in that month or later\"? Is the period a calendar month or 30 days from signup? Write the definition on the chart.\n\n### Incomplete cohorts\nThe newest cohort has not had time to reach month 3. Show those cells as blank, not zero, or the product will appear to be getting worse.\n\n### Small cohorts\nA cohort of five people moves 20 points when one person leaves. Show the size beside every percentage.\n\n### Reading the table\nDown a column, you compare cohorts at the same age, which tells you whether newer users stay better. Along a row, you see how one group decays and whether it levels off, which suggests a loyal core.",
  example: { kind: "sql", setup: SHOP,
      code: r`WITH paid AS (
  SELECT customer_id, date_trunc('month', order_date)::date AS month
  FROM orders WHERE status = 'paid'
), first AS (
  SELECT customer_id, MIN(month) AS cohort FROM paid GROUP BY customer_id
)
SELECT f.cohort,
       (EXTRACT(YEAR FROM p.month) - EXTRACT(YEAR FROM f.cohort)) * 12
         + EXTRACT(MONTH FROM p.month) - EXTRACT(MONTH FROM f.cohort) AS month_no,
       COUNT(DISTINCT p.customer_id) AS active
FROM paid p JOIN first f ON f.customer_id = p.customer_id
GROUP BY 1, 2
ORDER BY 1, 2;`,
      output: "cohort | month_no | active\n2026-01-01 | 0 | 2\n2026-01-01 | 1 | 1\n2026-01-01 | 2 | 2\n2026-02-01 | 0 | 1",
      steps: ["`paid` gives one row per paid order with its month.", "`first` finds the month each customer first paid.", "The month number is calendar months since that first month.", "Distinct customers are counted, so two orders in a month count once."] },
  practice: [
    { kind: "sql", prompt: "Return `customer_id` and `cohort`, the first day of the month of their first paid order.", setup: SHOP,
      starter: r`SELECT customer_id, order_date AS cohort FROM orders WHERE status = 'paid'`,
      solution: r`SELECT customer_id, date_trunc('month', MIN(order_date))::date AS cohort FROM orders WHERE status = 'paid' GROUP BY customer_id` },
    { kind: "sql", prompt: "Return each `cohort` with `size`, the number of customers in it.", setup: SHOP,
      starter: r`SELECT date_trunc('month', order_date)::date AS cohort, COUNT(*) AS size FROM orders WHERE status = 'paid' GROUP BY 1`,
      solution: r`SELECT cohort, COUNT(*) AS size FROM (
  SELECT customer_id, date_trunc('month', MIN(order_date))::date AS cohort
  FROM orders WHERE status = 'paid' GROUP BY customer_id
) x GROUP BY cohort` },
    { kind: "sql", prompt: "This should give, for the January cohort, the share of its customers who paid again in February, column `retained` rounded to 2 decimals. It divides by the wrong thing.", setup: SHOP, bug: true,
      starter: r`WITH jan AS (
  SELECT customer_id FROM orders WHERE status = 'paid'
  GROUP BY customer_id HAVING MIN(order_date) < '2026-02-01'
)
SELECT ROUND(COUNT(DISTINCT o.customer_id) * 1.0 / COUNT(*), 2) AS retained
FROM jan JOIN orders o ON o.customer_id = jan.customer_id
WHERE o.status = 'paid' AND o.order_date >= '2026-02-01' AND o.order_date < '2026-03-01'`,
      solution: r`WITH jan AS (
  SELECT customer_id FROM orders WHERE status = 'paid'
  GROUP BY customer_id HAVING MIN(order_date) < '2026-02-01'
)
SELECT ROUND(COUNT(DISTINCT o.customer_id) * 1.0 / (SELECT COUNT(*) FROM jan), 2) AS retained
FROM jan JOIN orders o ON o.customer_id = jan.customer_id
WHERE o.status = 'paid' AND o.order_date >= '2026-02-01' AND o.order_date < '2026-03-01'` },
  ],
  held: { kind: "choice", prompt: "Month 3 retention for the newest cohort shows 0 percent, and that cohort is only one month old. What should the report do?",
      options: ["Leave the cell blank, since it cannot be measured yet", "Show 0, since that is what the query returned, and add a footnote", "Drop the newest cohort from the report until it is three months old", "Fill it with the month 3 figure of the previous cohort as an estimate"],
      answer: [0], why: "The period has not happened. A zero reads as total loss." },
  interview: [
    { q: "How would you build a monthly retention table in SQL?",
      weak: "Count active users each month.",
      strong: "First activity month per user, join back to activity, compute calendar month offset, count distinct users per cohort and offset, divide by cohort size, and blank future cells.",
      points: ["first period", "offset", "distinct and divide"],
      followups: [["Retention rose for new cohorts. Is the product better?", "Possibly; I check that the mix of acquisition channels, the definition and the season did not change."], ["What is the difference from churn?", "Churn is the share lost in a period; with the same definition it is the complement of retention for that step."]] },
    { q: "Why can overall active users grow while retention gets worse?",
      weak: "That cannot happen.",
      strong: "Heavy acquisition can hide loss: enough new users replace those leaving. Cohorts separate the two.",
      points: ["acquisition masks churn", "cohorts reveal it"] },
  ],
  checked: {"source": "PostgreSQL documentation: date and time functions", "url": "https://www.postgresql.org/docs/current/functions-datetime.html", "date": "24 December 2026"},
});
