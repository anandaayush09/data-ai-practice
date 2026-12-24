import { c, r } from '../schema';
const D = "CREATE TABLE orders(order_id int, status text, order_date date, amount numeric); INSERT INTO orders VALUES (1,'paid','2026-03-01',100),(2,'paid','2026-03-31',200),(3,'refunded','2026-03-10',300),(4,'paid','2026-04-01',400); CREATE TABLE items(order_id int, product text); INSERT INTO items VALUES (1,'a'),(1,'b'),(2,'c'),(4,'d');";
export default c({
  title: "AI-written SQL",
  depth: "working",
  understand: {
    what: "Using a model to draft queries, while you supply the schema, definitions and checks.",
    why: "It is fast at syntax and often wrong about your business: keys, grain, filters and dates.",
    how: "Give table grains, keys and the metric definition. Ask it to state assumptions. Run on a small case you can verify by hand.",
    when: "Drafting, translating dialects, explaining old queries.",
    alternatives: "Write it yourself when the logic is subtle.",
    misleads: "A query that runs and returns a plausible number is the dangerous case. It may join before summing, include refunds or drop the last day of the month.",
    code: r`-- four things to check: join keys and grain, filters, date boundaries, row counts`,
  },
  practice: [
    { kind: "sql", bug: true, prompt: "Asked for **March paid revenue**, an assistant wrote this. It is wrong in more than one way. Return one value, `revenue`.", setup: D,
      starter: "SELECT SUM(o.amount) AS revenue\nFROM orders o JOIN items i USING (order_id)\nWHERE o.order_date BETWEEN '2026-03-01' AND '2026-03-30'",
      solution: "SELECT SUM(amount) AS revenue FROM orders WHERE status = 'paid' AND order_date >= '2026-03-01' AND order_date < '2026-04-01'" },
  ],
  interview: [{ q: "How do you use AI tools for SQL without shipping wrong numbers?", weak: "I trust it if it runs.",
    strong: "I give it the grain, keys and definitions, read the query line by line, and check the result against a control total and a few rows by hand, especially joins, filters and date edges. I own the number.",
    points: ["context given", "review joins, filters, dates", "independent check"] }],
  apply: [["HR", "Drafting a headcount query."], ["E-commerce", "Explaining a legacy revenue query."], ["Healthcare", "Translating a query to another dialect."]],
  cards: [["Which four things do you check in generated SQL?", "Joins and grain, filters, date boundaries, row counts."], ["Who is responsible for the number?", "The person who reports it."]],
  more: "Your Data Analyst guide: AI-checked SQL.",
});
