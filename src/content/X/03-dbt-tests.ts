import { c, r } from '../schema';
export default c({
  title: "dbt tests",
  depth: { da: "working", ds: "conceptual", ai: "conceptual" },
  understand: {
    what: "Assertions about data. Built in: unique, not_null, accepted_values, relationships. A test is a query that returns the failing rows.",
    why: "Broken data is caught before a stakeholder sees it.",
    how: "Test the key of every model, important foreign keys and allowed values; add custom queries for business rules and freshness checks for sources.",
    when: "On every build, and in CI for changes.",
    alternatives: "Database constraints, Great Expectations, hand-written checks.",
    misleads: "Passing tests only cover what you wrote. Too many warnings that nobody reads are the same as none.",
    code: r`columns:
  - name: order_id
    data_tests: [unique, not_null]`,
  },
  practice: [
    { kind: "sql", prompt: "Write the test query for a **relationships** check: return the `order_id`s whose customer does not exist.",
      setup: "CREATE TABLE customers(customer_id int); INSERT INTO customers VALUES (1),(2); CREATE TABLE orders(order_id int, customer_id int); INSERT INTO orders VALUES (10,1),(11,3),(12,2),(13,4);",
      starter: "SELECT order_id FROM orders",
      solution: "SELECT o.order_id FROM orders o LEFT JOIN customers c USING (customer_id) WHERE c.customer_id IS NULL" },
    { kind: "sql", prompt: "Write the **unique** test: return each `order_id` that appears more than once.",
      setup: "CREATE TABLE orders(order_id int); INSERT INTO orders VALUES (10),(11),(11),(12);",
      starter: "SELECT order_id FROM orders",
      solution: "SELECT order_id FROM orders GROUP BY order_id HAVING COUNT(*) > 1" },
  ],
  interview: [{ q: "What would you test on an orders model?", weak: "That it has rows.",
    strong: "The order key is unique and not null, the customer exists, status is one of the known values, amounts are not negative, the source is fresh, and revenue reconciles with the source within a tolerance.",
    points: ["key", "relationships and values", "freshness", "reconciliation"] }],
  apply: [["Banking", "No transaction without an account."], ["Logistics", "Delivery date not before dispatch."], ["HR", "No duplicate employee ids."]],
  cards: [["When does a dbt test fail?", "When its query returns rows."], ["Name the four built-in tests.", "unique, not_null, accepted_values, relationships."]],
  more: "dbt documentation: Add data tests to your DAG.",
});
