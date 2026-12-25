import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Indexes and query performance",
  depth: "conceptual",
  level: { ai: 3 },
  understand: {
    what: "An index is a separate sorted structure that lets the database find rows without reading the whole table.",
    why: "It is the usual first answer to a slow query, and a usual interview question.",
    how: "A B-tree supports equality, ranges and sorting. A composite index works best when the query filters on its leading columns. `EXPLAIN ANALYZE` shows what the planner did.",
    when: "Columns used to filter or join large tables, where few rows are selected.",
    misleads: "An index on every column slows writes and may never be used. A function on the column, such as `lower(email)`, ignores a plain index.",
    code: `CREATE INDEX ON orders (customer_id, order_date);
EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 1;`,
  },
  practice: [{ kind: "choice", prompt: "The table has an index on `(customer_id, order_date)`. Which queries can use it well?", options: ["WHERE customer_id = 7", "WHERE customer_id = 7 AND order_date > '2026-01-01'", "WHERE order_date > '2026-01-01' AND order_date < '2026-02-01'", "WHERE customer_id + 0 = 7"], answer: [0, 1], why: "A composite B-tree works from its leading column, and wrapping a column in an expression hides it. PostgreSQL 18 can sometimes skip over a leading column that has very few distinct values, but do not count on it." }],
  interview: [{ q: "Why not index every column?", weak: "It takes too long to create.",
    strong: "Each index costs storage and must be updated on every insert, update and delete, slowing writes. Many would never be chosen by the planner. I add indexes from real query patterns and confirm with EXPLAIN.",
    points: ["write cost", "storage", "planner may ignore", "measure with EXPLAIN"] }],
  apply: [["Banking", "Lookups by account and date."], ["Customer support", "Open tickets by customer."], ["Company knowledge search", "Vector and keyword indexes."]],
  cards: [["Which columns of a composite index matter most?", "The leading ones. Without them it helps far less, if at all."], ["What does EXPLAIN ANALYZE show?", "The plan actually run and its timings."]],
  more: "Use The Index, Luke; PostgreSQL docs on indexes.",
});
