import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Self-joins and consecutive periods",
  depth: "working",
  level: { ai: 2 },
  understand: {
    what: "A table joined to itself, using two aliases, compares rows of the same table.",
    why: "Referrals, hierarchies and bought-this-month-and-next questions need it.",
    how: "Treat the aliases as two copies: `customers c JOIN customers ref ON c.referrer_id = ref.id`.",
    when: "Parent and child rows, or pairs within one table.",
    alternatives: "`LAG` is often simpler for previous-row comparisons.",
    misleads: "Pairs appear twice unless you require `a.id < b.id`.",
    code: `SELECT c.name, ref.name AS referred_by
FROM customers c JOIN customers ref ON ref.id = c.referrer_id;`,
  },
  practice: [{ kind: "sql", setup: SHOP, prompt: "Customers with paid orders in two consecutive months: just `customer_id`, once each.",
    starter: "SELECT customer_id FROM orders", solution: `WITH m AS (SELECT DISTINCT customer_id, date_trunc('month', order_date) m FROM orders WHERE status='paid')
SELECT DISTINCT a.customer_id FROM m a JOIN m b ON b.customer_id=a.customer_id AND b.m = a.m + interval '1 month'` }],
  interview: [{ q: "How do you find customers who bought in consecutive months?", weak: "Count their orders and check there are at least two.",
    strong: "Reduce to one row per customer and month, then self-join on the same customer with month plus one interval, or use LAG over month and check the difference. Counting orders is wrong because two orders may be in the same month or far apart.",
    points: ["distinct customer-month", "join or LAG on adjacent month", "why counting fails"] }],
  apply: [["HR", "Employee and manager names."], ["Cybersecurity", "Two logins by one account from different cities within minutes."], ["Travel", "Connecting flight pairs."]],
  cards: [["How do you avoid duplicate pairs in a self-join?", "`a.id < b.id`."], ["What must you do before matching adjacent months?", "Reduce to one row per entity per month."]],
  more: "pgexercises.com, self joins.",
});
