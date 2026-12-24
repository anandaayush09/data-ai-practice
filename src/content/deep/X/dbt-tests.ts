import { d, r } from '../../schema';
export default d({
  teach: "A data test is a query that should return **no rows**. Each row it returns is a violation.\n\n### Built in\ndbt ships with four generic tests you declare in YAML:\n- `unique`: no value repeats.\n- `not_null`: no value is missing.\n- `accepted_values`: only values from a list.\n- `relationships`: every key exists in another table.\n\nFor anything else, write a **singular** test: a `SELECT` of the bad rows, such as orders delivered before they were placed.\n\n### What to test\nStart from how the data could mislead a decision. The key that defines the grain: unique and not null. Foreign keys used in joins. Status fields that drive filters. A business rule or two. A reconciliation of a mart total against its source. **Freshness** of sources, since stale data passes every other test.\n\n### Severity\nA failing test can stop the run or only warn. Make the ones that would put a wrong number in front of someone stop the run. Warnings nobody reads are the same as no test. Run the tests on every code change too, against a small but realistic copy of the data.\n\n### Reading failures\nDo not delete the test or widen the accepted list just to pass. Find whether the data changed for a good reason, then record the decision.\n\n### Beyond rules\nTests catch what you thought of. Volume and distribution checks, such as today's row count against the usual range, catch surprises like a source that sends half its rows.\n\n### Common mistakes\nTesting everything weakly, testing only the final table so the cause is hard to find, and no owner for failures.",
  example: { kind: "sql", setup: r`CREATE TABLE customers(id int); CREATE TABLE orders(order_id int, customer_id int, status text); INSERT INTO customers VALUES (1),(2); INSERT INTO orders VALUES (10,1,'paid'),(11,9,'paid'),(11,2,'payed'),(12,NULL,'paid');`,
      code: r`SELECT 'unique order_id' AS test, count(*) AS failures
  FROM (SELECT order_id FROM orders GROUP BY order_id HAVING count(*) > 1) x
UNION ALL
SELECT 'not_null customer_id', count(*) FROM orders WHERE customer_id IS NULL
UNION ALL
SELECT 'accepted status', count(*) FROM orders WHERE status NOT IN ('paid','cancelled','refunded')
UNION ALL
SELECT 'relationship', count(*) FROM orders o
  WHERE o.customer_id IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM customers c WHERE c.id = o.customer_id);`,
      output: "test | failures\nunique order_id | 1\nnot_null customer_id | 1\naccepted status | 1\nrelationship | 1",
      steps: ["Each part selects the rows that break one rule and counts them.", "Order 11 appears twice, one order has no customer, one status is misspelled and one customer does not exist.", "These are the four generic tests written out as SQL.", "A healthy model gives zero on every line."] },
  practice: [
    { kind: "choice", prompt: "A test is a query. When does it pass?",
      options: ["When it returns no rows", "When it returns one row", "When it runs without error", "When it returns all rows"],
      answer: [0], why: "Returned rows are the failures." },
    { kind: "sql", prompt: "Write a singular test: return the `id` of shipments delivered before they were shipped, ordered by id.", setup: r`CREATE TABLE shipments(id int, shipped date, delivered date); INSERT INTO shipments VALUES (1,'2026-03-01','2026-03-03'),(2,'2026-03-05','2026-03-04'),(3,'2026-03-05',NULL),(4,'2026-03-09','2026-03-01');`, ordered: true,
      starter: r`SELECT id FROM shipments ORDER BY id`,
      solution: r`SELECT id FROM shipments WHERE delivered < shipped ORDER BY id` },
    { kind: "sql", prompt: "This test should list statuses outside `new`, `paid`, `cancelled`, including a missing status, but it misses the missing one. Return the `id`s ordered.", setup: r`CREATE TABLE orders(id int, status text); INSERT INTO orders VALUES (1,'paid'),(2,'PAID'),(3,NULL),(4,'new');`, ordered: true, bug: true,
      starter: r`SELECT id FROM orders WHERE status NOT IN ('new','paid','cancelled') ORDER BY id`,
      solution: r`SELECT id FROM orders WHERE status IS NULL OR status NOT IN ('new','paid','cancelled') ORDER BY id` },
  ],
  held: { kind: "sql", prompt: "Write a reconciliation test: return the `day`s where the mart total differs from the source total, including days missing from the mart. Order by day.", setup: r`CREATE TABLE src(day date, amount int); CREATE TABLE mart(day date, amount int); INSERT INTO src VALUES ('2026-03-01',5),('2026-03-01',5),('2026-03-02',7),('2026-03-03',2); INSERT INTO mart VALUES ('2026-03-01',10),('2026-03-02',14);`, ordered: true,
      starter: r`SELECT day FROM mart ORDER BY day`,
      solution: r`SELECT s.day FROM (SELECT day, sum(amount) AS a FROM src GROUP BY day) s LEFT JOIN mart m ON m.day = s.day WHERE m.amount IS DISTINCT FROM s.a ORDER BY s.day` },
  interview: [
    { q: "What would you test on an orders model?",
      weak: "That the run succeeds.",
      strong: "Order id unique and not null, customer id present and existing, status in the allowed list, amount not negative, dates in order, freshness of the source, and totals reconciled with the source for closed days.",
      points: ["keys", "references and values", "reconciliation and freshness"],
      followups: [["A uniqueness test starts failing. What do you do?", "Stop the downstream build, find the duplicate keys and their origin, and fix at the source or deduplicate with a stated rule."], ["Would you deduplicate silently?", "No, it hides a real defect; if I must, I log how many rows were removed."], ["What can these tests not catch?", "Values that are valid but wrong, such as half the rows missing; volume checks help there."]] },
    { q: "Why check source freshness?",
      weak: "For speed.",
      strong: "If loading stopped, every rule can still pass on yesterday's data and the dashboard looks normal. A freshness check reports that nothing new arrived.",
      points: ["stale data passes other tests", "silent failure"] },
  ],
  checked: {"source": "dbt documentation: Add data tests to your DAG", "url": "https://docs.getdbt.com/docs/build/data-tests", "date": "24 December 2026"},
});
