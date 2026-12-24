import { c, r } from '../schema';
export default c({
  title: "dbt models",
  depth: { da: "working", ds: "conceptual", ai: "conceptual" },
  understand: {
    what: "dbt turns SELECT statements in files into tables or views, in dependency order. `ref()` links models.",
    why: "Transformations get version control, review, tests and documentation.",
    how: "Layer them: staging cleans one source each, intermediate joins, marts serve the business. Choose view, table or incremental materialisation.",
    when: "When many queries repeat the same cleaning and joins.",
    alternatives: "Database views, scheduled SQL scripts, stored procedures.",
    misleads: "An incremental model misses late or updated rows unless the filter and unique key handle them. A green run means the SQL ran, not that numbers are right.",
    code: r`-- models/marts/fct_orders.sql
select o.order_id, o.customer_id, o.amount
from {{ ref('stg_orders') }} o
where o.status = 'paid'`,
  },
  practice: [
    { kind: "sql", prompt: "Write the SELECT of a staging model: rename `ID` to `order_id`, lower-case `status`, turn `amount_paise` into rupees as `amount`.",
      setup: "CREATE TABLE raw_orders(\"ID\" int, status text, amount_paise int); INSERT INTO raw_orders VALUES (1,'PAID',50000),(2,'Cancelled',9900);",
      starter: "SELECT * FROM raw_orders",
      solution: "SELECT \"ID\" AS order_id, LOWER(status) AS status, amount_paise / 100.0 AS amount FROM raw_orders" },
  ],
  interview: [{ q: "What does dbt add over writing SQL scripts?", weak: "It runs SQL faster.",
    strong: "Dependencies from `ref`, so it builds in the right order; tests and documentation beside the code; environments and review through Git. The database still does the computing.",
    points: ["dependency graph", "tests and docs", "version control"] }],
  apply: [["E-commerce", "One clean orders table everyone uses."], ["Healthcare", "Standardised visit records."], ["Developer tools", "Usage events rolled up daily."]],
  cards: [["What does ref() do?", "Refers to another model and records the dependency."], ["Risk of incremental models?", "Late or changed rows being missed."]],
  more: "dbt documentation: About dbt models.",
});
