import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Deduplication",
  depth: "working",
  understand: {
    what: "Finding rows that represent the same thing more than once, and keeping one by a stated rule.",
    why: "Retries and repeated loads create duplicates that inflate totals.",
    how: "Count by the business key with `HAVING COUNT(*) > 1`. To keep one, rank with `ROW_NUMBER` partitioned by the key and ordered by recency.",
    when: "Before any total from event or ingestion data.",
    misleads: "`SELECT DISTINCT` hides duplicates only when every column matches, and can also remove two genuine identical purchases.",
    code: `SELECT * FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY loaded_at DESC) AS n
  FROM txns
) t WHERE n = 1;`,
  },
  practice: [{ kind: "sql", setup: `CREATE TABLE txns(txn_id int, amount numeric, loaded_at timestamp);
INSERT INTO txns VALUES (1,100,'2026-03-01 10:00'),(1,100,'2026-03-01 10:05'),(2,100,'2026-03-01 11:00'),(3,50,'2026-03-02 09:00'),(3,75,'2026-03-02 12:00');`,
    prompt: "Keep the latest load of each `txn_id` and return `txn_id`, `amount`.",
    starter: "SELECT DISTINCT txn_id, amount FROM txns", solution: `SELECT txn_id, amount FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY loaded_at DESC) n FROM txns) x WHERE n = 1`, bug: true }],
  interview: [{ q: "You find duplicate transactions. What do you do?", weak: "Use DISTINCT.",
    strong: "First define what makes two rows the same, using the business key, and count how many there are and what amount they add. Then find the cause. I deduplicate in the pipeline with a rule such as latest wins, add a uniqueness test, and tell anyone who saw the inflated number.",
    points: ["define the key", "measure impact", "find the cause", "rule plus test"] }],
  apply: [["Banking", "A payment retried twice must be counted once."], ["E-commerce", "Repeated webhook events."], ["Healthcare", "The same patient registered twice."]],
  cards: [["How do you list duplicated keys?", "`GROUP BY key HAVING COUNT(*) > 1`."], ["Why is DISTINCT risky?", "It can hide real repeats and misses near-duplicates."]],
  more: "PostgreSQL docs: window functions.",
});
