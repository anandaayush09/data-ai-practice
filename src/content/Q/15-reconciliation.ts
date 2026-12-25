import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Reconciliation and validating results",
  depth: "working",
  understand: {
    what: "Checking a number a second, independent way: control totals, row counts and line-by-line differences.",
    why: "A number is not finished until it is verified and tied to a decision.",
    how: "Compare counts before and after joins, sum at two grains, and use a full join or `EXCEPT` to list what differs.",
    when: "Before sharing any figure, and always for AI-written SQL.",
    misleads: "Two totals can match while individual rows are wrong in opposite directions.",
    code: `SELECT o.id, o.amount, SUM(p.paid) AS paid
FROM orders o LEFT JOIN payments p ON p.order_id = o.id
WHERE o.status = 'paid'
GROUP BY o.id, o.amount
HAVING o.amount IS DISTINCT FROM SUM(p.paid);`,
  },
  practice: [{ kind: "sql", setup: SHOP, prompt: "List paid orders whose payments do not equal the order amount: `id`, `amount`, total `paid`.",
    starter: `SELECT o.id, o.amount, p.paid FROM orders o JOIN payments p ON p.order_id=o.id WHERE o.status='paid' AND o.amount <> p.paid`,
    solution: `SELECT o.id, o.amount, SUM(p.paid) FROM orders o LEFT JOIN payments p ON p.order_id=o.id
WHERE o.status='paid' GROUP BY o.id, o.amount HAVING o.amount IS DISTINCT FROM SUM(p.paid)`, bug: true },
    { kind: "choice", prompt: "You are asked to verify an AI-written query for last month's revenue. Which checks matter?", options: ["Row count before and after each join", "That the join keys are the right ones and unique where expected", "Status filters and the first and last day included", "That the query is neatly formatted and every keyword is written in capitals"], answer: [0, 1, 2], why: "Then confirm the headline figure with a simple independent query." }],
  interview: [{ q: "How do you know your number is right?", weak: "The query ran without errors.",
    strong: "I check it a second way: totals against a trusted source, row counts through each step, a few records traced by hand and edge dates. I say what remains unverified and which decision the number supports.",
    points: ["independent check", "counts and samples", "boundaries", "state limits"] }],
  apply: [["Banking", "Ledger versus payment gateway."], ["Logistics", "Dispatched versus delivered counts."], ["E-commerce", "Dashboard revenue versus finance."]],
  cards: [["Name three ways to check a total.", "Another source, another grain, and tracing sample rows."], ["What does IS DISTINCT FROM do?", "Compares treating NULL as a value."]],
  more: "Your Data Analyst roadmap rule: check the number a second way.",
});
