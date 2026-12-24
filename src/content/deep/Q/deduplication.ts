import { d, r } from '../../schema';
import { LOGINS } from '../../data';
export default d({
  teach: "Duplicates make every total too high while each row looks fine. Handling them is three jobs: find them, decide why they exist, and then choose which row survives.\n\n### Find\nDecide what should be unique, the key, then group by it and keep groups with more than one row: `GROUP BY txn_id HAVING COUNT(*) > 1`. Also check whether the duplicates are identical or differ in some columns. That difference is the clue to the cause.\n\n### Understand\nCommon causes are a load job that ran twice, a source that resends updated records, a join that multiplied rows, and genuine repeat events that only look alike. Two identical coffee purchases a minute apart may both be real. Deleting them loses revenue.\n\n### Choose\n`ROW_NUMBER() OVER (PARTITION BY key ORDER BY preference)` numbers the copies, and you keep number 1. The `ORDER BY` states the rule: the latest load, the most complete record, the source you trust. Add a final unique column so the choice is repeatable.\n\n`DISTINCT` only removes rows that are identical in every selected column, so it does nothing for the same transaction with two different load times. `DISTINCT ON (key)` is a PostgreSQL shortcut that keeps the first row per key according to `ORDER BY`.\n\n### Prevent\nA query that deduplicates hides a broken pipeline. Fix the source when you can: a unique constraint or primary key rejects the second copy at write time, and an upsert, `INSERT ... ON CONFLICT`, makes a rerun harmless.\n\n### Report it\nSay how many rows you removed, by what rule and how much the total changed. If a figure was already published with duplicates in it, tell the people who used it.",
  example: { kind: "sql", setup: r`CREATE TABLE feed(txn_id int, amount int, loaded_at date, batch text);
INSERT INTO feed VALUES (1,100,'2026-03-01','a'),(1,100,'2026-03-02','b'),(2,250,'2026-03-01','a'),
 (3,80,'2026-03-01','a'),(3,95,'2026-03-03','c'),(4,60,'2026-03-02','b');`,
      code: r`SELECT txn_id, amount, loaded_at, batch,
       ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY loaded_at DESC) AS keep_if_1,
       COUNT(*) OVER (PARTITION BY txn_id) AS copies
FROM feed
ORDER BY txn_id, loaded_at;`,
      output: "txn_id | amount | loaded_at | batch | keep_if_1 | copies\n1 | 100 | 2026-03-01 | a | 2 | 2\n1 | 100 | 2026-03-02 | b | 1 | 2\n2 | 250 | 2026-03-01 | a | 1 | 1\n3 | 80 | 2026-03-01 | a | 2 | 2\n3 | 95 | 2026-03-03 | c | 1 | 2\n4 | 60 | 2026-03-02 | b | 1 | 1",
      steps: ["`COUNT(*) OVER` shows how many copies each transaction has without collapsing rows.", "`ROW_NUMBER` gives 1 to the latest load of each transaction.", "Transaction 3 has two different amounts, so this is a correction and not a double load."] },
  practice: [
    { kind: "sql", prompt: "Return each `txn_id` that appears more than once, with `copies`.", setup: r`CREATE TABLE feed(txn_id int, amount int, loaded_at date, batch text);
INSERT INTO feed VALUES (1,100,'2026-03-01','a'),(1,100,'2026-03-02','b'),(2,250,'2026-03-01','a'),
 (3,80,'2026-03-01','a'),(3,95,'2026-03-03','c'),(4,60,'2026-03-02','b');`,
      starter: r`SELECT txn_id, 1 AS copies FROM feed`,
      solution: r`SELECT txn_id, COUNT(*) AS copies FROM feed GROUP BY txn_id HAVING COUNT(*) > 1` },
    { kind: "sql", prompt: "Return the total `amount` as `total`, counting only the latest load of each `txn_id`.", setup: r`CREATE TABLE feed(txn_id int, amount int, loaded_at date, batch text);
INSERT INTO feed VALUES (1,100,'2026-03-01','a'),(1,100,'2026-03-02','b'),(2,250,'2026-03-01','a'),
 (3,80,'2026-03-01','a'),(3,95,'2026-03-03','c'),(4,60,'2026-03-02','b');`,
      starter: r`SELECT SUM(amount) AS total FROM feed`,
      solution: r`SELECT SUM(amount) AS total FROM (
  SELECT amount, ROW_NUMBER() OVER (PARTITION BY txn_id ORDER BY loaded_at DESC) AS n FROM feed
) x WHERE n = 1` },
    { kind: "sql", prompt: "This uses DISTINCT to remove duplicate logins, but includes a column that differs. Return one row per `user_id` and `day`, with `logins` counting the raw rows.", setup: LOGINS, bug: true,
      starter: r`SELECT DISTINCT user_id, day, 1 AS logins FROM logins`,
      solution: r`SELECT user_id, day, COUNT(*) AS logins FROM logins GROUP BY user_id, day` },
  ],
  held: { kind: "sql", prompt: "Return `txn_id` of transactions whose copies disagree on the amount.", setup: r`CREATE TABLE feed(txn_id int, amount int, loaded_at date, batch text);
INSERT INTO feed VALUES (1,100,'2026-03-01','a'),(1,100,'2026-03-02','b'),(2,250,'2026-03-01','a'),
 (3,80,'2026-03-01','a'),(3,95,'2026-03-03','c'),(4,60,'2026-03-02','b');`,
      starter: r`SELECT txn_id FROM feed GROUP BY txn_id HAVING COUNT(*) > 1`,
      solution: r`SELECT txn_id FROM feed GROUP BY txn_id HAVING COUNT(DISTINCT amount) > 1` },
  interview: [
    { q: "A dashboard total doubled overnight. How would you investigate?",
      weak: "Add DISTINCT to the query.",
      strong: "Compare row counts by load date and by key to see whether a job ran twice or a join changed. Fix the cause, remove the extra rows by a stated rule, and add a uniqueness test.",
      points: ["find the cause", "rule for survivors", "prevent recurrence"],
      followups: [["How would you find which load caused it?", "Group by load batch or date and compare counts with a normal day."], ["What stops it happening again?", "A unique constraint or an idempotent upsert, and an automated test that fails the run."]] },
    { q: "Why is DISTINCT not a good fix for duplicates?",
      weak: "It is slow.",
      strong: "It only removes fully identical rows, hides the reason for them, and can merge genuine repeat events. I deduplicate on a business key with an explicit rule.",
      points: ["whole-row only", "hides the cause"] },
  ],
  checked: {"source": "PostgreSQL documentation: SELECT, DISTINCT clause", "url": "https://www.postgresql.org/docs/current/sql-select.html", "date": "24 December 2026"},
});
