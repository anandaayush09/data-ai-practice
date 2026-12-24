import { c } from '../schema';
export default c({
  title: "Grain, facts and dimensions",
  depth: "working",
  understand: {
    what: "Designing warehouse tables: each fact table has one stated grain, and dimensions describe its keys. A slowly changing dimension keeps history.",
    why: "Clear grain is what makes every later metric correct.",
    how: "Write 'one row per ...' for each table, enforce it with a uniqueness test, and keep old dimension versions with valid-from and valid-to dates when history matters.",
    when: "Building shared tables that others query.",
    alternatives: "Wide one-big-table models for a single use.",
    misleads: "Overwriting a customer's city restates last year's regional sales. Two grains in one table make any sum wrong.",
  },
  practice: [
    { kind: "sql", prompt: "A type 2 dimension. Return `order_id, city` using the city that was valid **on the order date**.",
      setup: "CREATE TABLE dim_customer(customer_id int, city text, valid_from date, valid_to date); INSERT INTO dim_customer VALUES (1,'Pune','2025-01-01','2026-03-01'),(1,'Delhi','2026-03-01','9999-01-01'); CREATE TABLE orders(order_id int, customer_id int, order_date date); INSERT INTO orders VALUES (10,1,'2026-01-15'),(11,1,'2026-04-02');",
      starter: "SELECT o.order_id, d.city FROM orders o JOIN dim_customer d USING (customer_id)",
      solution: "SELECT o.order_id, d.city FROM orders o JOIN dim_customer d ON d.customer_id = o.customer_id AND o.order_date >= d.valid_from AND o.order_date < d.valid_to" },
  ],
  interview: [{ q: "What is a slowly changing dimension?", weak: "A table that updates slowly.",
    strong: "A dimension whose attributes change over time, and a choice about history. Type 1 overwrites; type 2 adds a new row with validity dates so past facts keep the old description.",
    points: ["type 1 overwrites", "type 2 keeps history", "join by date"] }],
  apply: [["HR", "Employees changing department."], ["Banking", "Customers changing risk band."], ["E-commerce", "Products changing category."]],
  cards: [["What must you state for every fact table?", "Its grain."], ["Which SCD type keeps history?", "Type 2."]],
  more: "Kimball dimensional modelling techniques (Kimball Group site).",
});
