import { c } from '../schema';
import { SHOP } from '../data';
export default c({
  title: "New and returning customers",
  depth: "working",
  understand: {
    what: "Classifying each order by whether it is the customer's first, then tracking the two groups separately.",
    why: "Growth from buying new customers and growth from keeping them call for different action.",
    how: "Find each customer's first paid order date; an order in that period is new, later ones returning. Fix the period (month) before counting.",
    when: "Growth and marketing reviews.",
    alternatives: "Cohort retention for a fuller picture.",
    misleads: "Guest checkouts and duplicate accounts make returning customers look new. A short data history does the same for early months.",
  },
  practice: [
    { kind: "sql", prompt: "Using paid orders, return `kind, orders` where kind is `new` for a customer's first paid order and `returning` otherwise.", setup: SHOP,
      starter: "SELECT 'new' AS kind, COUNT(*) AS orders FROM orders WHERE status = 'paid'",
      solution: "WITH n AS (SELECT ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, id) AS rn FROM orders WHERE status = 'paid') SELECT CASE WHEN rn = 1 THEN 'new' ELSE 'returning' END AS kind, COUNT(*) AS orders FROM n GROUP BY 1" },
  ],
  interview: [{ q: "Revenue grew 20%. How do you tell whether the business is healthier?", weak: "Growth is growth.",
    strong: "Split it into new and returning revenue, and check retention by cohort and acquisition cost. Growth from discounts to new buyers who do not return is weaker than repeat purchase.",
    points: ["split new and returning", "retention", "cost of growth"] }],
  apply: [["E-commerce", "Repeat purchase by category."], ["Developer tools", "New against returning weekly users."], ["Travel", "Repeat bookers."]],
  cards: [["When is a customer 'new'?", "In the period of their first purchase."], ["Why do early months show few returners?", "The history before the data starts is missing."]],
  more: "Related: Cohorts and retention in SQL.",
});
