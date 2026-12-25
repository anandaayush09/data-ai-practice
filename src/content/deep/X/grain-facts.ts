import { d, r } from '../../schema';
export default d({
  teach: "Every table answers the question \"one row per what?\". That answer is its **grain**, and stating it prevents most wrong totals.\n\n### Facts and dimensions\nA **fact** table records events or measurements: orders, payments, page views. Its columns are keys and numbers you add up. A **dimension** table describes the things involved: customer, product, date. Joining facts to dimensions gives a **star schema**, easy to query and hard to get wrong when keys are unique.\n\nKeep one grain per table. A table mixing order rows and order-line rows gives doubled totals the moment someone sums it.\n\n### Additivity\nSales amount adds across every dimension. A **balance** or stock level adds across shops but not across days: take the closing value. A **ratio** never adds; store its numerator and denominator.\n\n### History\nWhen a customer moves city, should last year's sales move too?\n- **Type 1**: overwrite. History is restated under the new city.\n- **Type 2**: add a new row with `valid_from` and `valid_to`. Each sale joins to the version that was true on its date.\n\nChoose per attribute, by asking what the business means.\n\n### Keys\nA dimension with history needs its own surrogate key, since the business key now repeats. Test that keys are unique and that every fact finds its dimension row. An \"unknown\" row for missing references is safer than losing facts in a join.\n\nA date dimension with one row per day saves repeating calendar logic and lets a report show days with no sales.\n\n### Common mistakes\nNo stated grain, joining a type 2 table without the date condition, and adding up balances over time.",
  example: { kind: "sql", setup: r`CREATE TABLE fact_orders(order_id int, cust_id int, order_date date, amount numeric); CREATE TABLE dim_customer(cust_id int, city text, valid_from date, valid_to date); INSERT INTO fact_orders VALUES (1,7,'2026-01-10',100),(2,7,'2026-03-05',200),(3,8,'2026-03-06',50); INSERT INTO dim_customer VALUES (7,'Pune','2025-01-01','2026-02-01'),(7,'Delhi','2026-02-01',NULL),(8,'Goa','2025-01-01',NULL);`,
      code: r`SELECT o.order_id, d.city AS city_then, n.city AS city_now
FROM fact_orders o
JOIN dim_customer d ON d.cust_id = o.cust_id
  AND o.order_date >= d.valid_from
  AND (o.order_date < d.valid_to OR d.valid_to IS NULL)
JOIN dim_customer n ON n.cust_id = o.cust_id AND n.valid_to IS NULL
ORDER BY o.order_id;`,
      output: "order_id | city_then | city_now\n1 | Pune | Delhi\n2 | Delhi | Delhi\n3 | Goa | Goa",
      steps: ["Customer 7 has two versions: Pune until February, then Delhi.", "The first join picks the version valid on the order date.", "The second join picks the current version.", "Order 1 was a Pune sale at the time and would be restated as Delhi under type 1."] },
  practice: [
    { kind: "choice", prompt: "A table has one row per product per warehouse per day with the closing stock. How do you get total stock for March?",
      options: ["Take the closing stock on the last day, summed over warehouses", "Sum every row in March", "Sum the total stock of each day across every day in March", "Average the warehouses and multiply by days"],
      answer: [0], why: "Stock is additive across warehouses, not across time." },
    { kind: "sql", prompt: "Return each `city` (as it was on the order date) with total `amount`, ordered by city.", setup: r`CREATE TABLE fact_orders(order_id int, cust_id int, order_date date, amount numeric); CREATE TABLE dim_customer(cust_id int, city text, valid_from date, valid_to date); INSERT INTO fact_orders VALUES (1,7,'2026-01-10',100),(2,7,'2026-03-05',200),(3,8,'2026-03-06',50); INSERT INTO dim_customer VALUES (7,'Pune','2025-01-01','2026-02-01'),(7,'Delhi','2026-02-01',NULL),(8,'Goa','2025-01-01',NULL);`, ordered: true,
      starter: r`SELECT city, sum(amount) AS amount FROM fact_orders JOIN dim_customer USING (cust_id) GROUP BY city ORDER BY city`,
      solution: r`SELECT d.city, sum(o.amount) AS amount
FROM fact_orders o JOIN dim_customer d ON d.cust_id = o.cust_id
  AND o.order_date >= d.valid_from AND (o.order_date < d.valid_to OR d.valid_to IS NULL)
GROUP BY d.city ORDER BY d.city` },
    { kind: "sql", prompt: "This should give total order revenue per order date, but joining to line items multiplies the order amount. Return `order_date, revenue`, ordered by date.", setup: r`CREATE TABLE orders(id int, order_date date, amount numeric); CREATE TABLE lines(order_id int, product text); INSERT INTO orders VALUES (1,'2026-03-01',100),(2,'2026-03-02',50); INSERT INTO lines VALUES (1,'a'),(1,'b'),(1,'c'),(2,'a');`, ordered: true, bug: true,
      starter: r`SELECT order_date, sum(amount) AS revenue FROM orders JOIN lines ON lines.order_id = orders.id GROUP BY order_date ORDER BY order_date`,
      solution: r`SELECT order_date, sum(amount) AS revenue FROM orders GROUP BY order_date ORDER BY order_date` },
  ],
  held: { kind: "sql", prompt: "Return the `order_id`s of orders with no customer version valid on the order date, ordered.", setup: r`CREATE TABLE fact_orders(order_id int, cust_id int, order_date date); CREATE TABLE dim_customer(cust_id int, valid_from date, valid_to date); INSERT INTO fact_orders VALUES (1,7,'2026-01-10'),(2,7,'2024-01-01'),(3,9,'2026-03-06'); INSERT INTO dim_customer VALUES (7,'2025-01-01',NULL);`, ordered: true,
      starter: r`SELECT order_id FROM fact_orders ORDER BY order_id`,
      solution: r`SELECT order_id FROM fact_orders o
WHERE NOT EXISTS (SELECT 1 FROM dim_customer d WHERE d.cust_id = o.cust_id
  AND o.order_date >= d.valid_from AND (o.order_date < d.valid_to OR d.valid_to IS NULL))
ORDER BY order_id` },
  interview: [
    { q: "What is the grain of a table and why does it matter?",
      weak: "The number of rows.",
      strong: "It is what one row represents. It decides which columns can be summed, which joins multiply rows and which key must be unique, so I write it down and test it.",
      points: ["one row per what", "drives sums and joins"],
      followups: [["How do you enforce it?", "A uniqueness test on the key that defines the grain, run on every build."], ["You need both order and line measures.", "Two fact tables at their own grain, or aggregate lines to order level before joining."], ["How do you find the grain of an unknown table?", "Test candidate keys for duplicates and confirm the meaning with its owner."]] },
    { q: "When would you keep history with a type 2 dimension?",
      weak: "Always.",
      strong: "When reports must show how things were at the time, such as sales by the region a customer then belonged to. If only the current value matters, such as a corrected spelling, I overwrite.",
      points: ["as it was at the time", "corrections overwrite"] },
  ],
  checked: {"source": "dbt documentation: Snapshots (type 2 history)", "url": "https://docs.getdbt.com/docs/build/snapshots", "date": "24 December 2026"},
});
