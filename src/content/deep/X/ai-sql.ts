import { d, r } from '../../schema';
export default d({
  teach: "An assistant writes SQL quickly and fluently. The query that fails loudly is harmless. The dangerous one runs and returns a believable number.\n\n### Give it what it cannot guess\nTable names and columns, the **grain** of each table, keys and how they join, the metric definition, the dialect, the date rules and time zone, and a few example values. Ask it to **state its assumptions** before the query.\n\n### Review in this order\n1. **Grain after each join.** Does any join multiply rows before a sum?\n2. **Filters.** Cancelled, refunded, test rows? Is the date range half-open?\n3. **NULLs.** `NOT IN`, `count(column)` and `<>` all have traps.\n4. **Denominators.** Right population, no integer division.\n5. **Names.** Columns that exist, functions that exist in your dialect.\n\n### Test it\nRun on a tiny table where you know the answer, including the awkward rows: a customer with no orders, two payments for one order, the last moment of the month. Compare a total with a second independent method. Read the plan or row counts before running on a large table.\n\n### Safety\nGive generated SQL a read-only role, a row limit and a timeout. Never paste customer data or passwords into a tool that is not approved for them. Text stored in your data can contain instructions, so treat it as data.\n\n### Your name is on the number\nYou are responsible for what you send. Be ready to explain each line in your own words.\n\n### Common mistakes\nTrusting a query because it ran, and asking the same assistant whether it is correct as the only check.",
  example: { kind: "sql", setup: r`CREATE TABLE orders(id int, status text, amount numeric, at timestamp); CREATE TABLE payments(order_id int, paid numeric); INSERT INTO orders VALUES (1,'paid',100,'2026-03-05 10:00'),(2,'paid',200,'2026-03-31 18:00'),(3,'cancelled',900,'2026-03-10 09:00'); INSERT INTO payments VALUES (1,60),(1,40),(2,200);`,
      code: r`SELECT
  -- the assistant's query
  (SELECT sum(o.amount) FROM orders o JOIN payments p ON p.order_id = o.id
    WHERE o.at BETWEEN '2026-03-01' AND '2026-03-31') AS assistant,
  -- the checked query
  (SELECT sum(amount) FROM orders
    WHERE status = 'paid' AND at >= '2026-03-01' AND at < '2026-04-01') AS checked;`,
      output: "assistant | checked\n200 | 300",
      steps: ["The assistant query runs and returns 200, which looks reasonable.", "It joins payments, so order 1 is counted once per payment.", "Its `BETWEEN` stops at midnight as 31 March starts, losing that day.", "The checked query has one row per order, filters status and uses a half-open range: 300."] },
  practice: [
    { kind: "choice", prompt: "Which request is most likely to get correct SQL?",
      options: ["One that gives table grains, keys, the metric definition and the date rule", "One that says \"get March revenue\"", "One that asks for the shortest possible query that returns an answer", "One that names only the database"],
      answer: [0], why: "The assistant cannot guess your grain or definitions." },
    { kind: "sql", prompt: "An assistant was asked for customers with no orders and wrote this. It returns nothing. Return the `name`s correctly, ordered.", setup: r`CREATE TABLE customers(id int, name text); CREATE TABLE orders(id int, customer_id int); INSERT INTO customers VALUES (1,'Asha'),(2,'Bilal'),(3,'Chitra'); INSERT INTO orders VALUES (10,1),(11,NULL);`, ordered: true, bug: true,
      starter: r`SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders) ORDER BY name`,
      solution: r`SELECT name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id) ORDER BY name` },
    { kind: "sql", prompt: "An assistant wrote this for the share of orders that were cancelled, and it returns 0. Return `share` as a percentage with one decimal.", setup: r`CREATE TABLE orders(id int, status text); INSERT INTO orders VALUES (1,'paid'),(2,'cancelled'),(3,'paid'),(4,'paid'),(5,'cancelled'),(6,'paid'),(7,'paid'),(8,'paid');`, bug: true,
      starter: r`SELECT sum(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) / count(*) * 100 AS share FROM orders`,
      solution: r`SELECT round(100.0 * sum(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) / count(*), 1) AS share FROM orders` },
  ],
  held: { kind: "sql", prompt: "An assistant joined both tables before summing. Return one row with `ordered` and `paid` totals that are each correct.", setup: r`CREATE TABLE orders(id int, amount int); CREATE TABLE payments(order_id int, paid int); INSERT INTO orders VALUES (1,100),(2,200); INSERT INTO payments VALUES (1,60),(1,40),(2,150);`,
      starter: r`SELECT sum(o.amount) AS ordered, sum(p.paid) AS paid FROM orders o JOIN payments p ON p.order_id = o.id`,
      solution: r`SELECT (SELECT sum(amount) FROM orders) AS ordered, (SELECT sum(paid) FROM payments) AS paid` },
  interview: [
    { q: "How do you use AI tools for SQL without shipping wrong numbers?",
      weak: "I check that the query runs.",
      strong: "I give grains, keys and definitions, ask for assumptions, review joins and filters, test on a small case with a known answer, reconcile a total another way, and run it with read-only access.",
      points: ["context", "review and known-answer test", "independent check"],
      followups: [["What error do you see most?", "A join that multiplies rows before a sum, and missing business filters."], ["How would you test it systematically?", "Keep a set of questions with verified answers and run generated queries against them whenever the tool or schema changes."], ["Would you let it run queries on its own?", "Only read-only, on approved views, with limits and logging, and with a person checking results that drive decisions."]] },
    { q: "Why is a running query not evidence that it is right?",
      weak: "It is evidence enough.",
      strong: "The database checks syntax and types, not meaning. Wrong grain, missing filters and wrong dates all run and return numbers.",
      points: ["syntax is not meaning", "plausible wrong answers"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 4, evaluating generated output", "date": "24 December 2026"},
});
