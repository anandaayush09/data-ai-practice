import { d, r } from '../../schema';
export default d({
  teach: "dbt turns a folder of `SELECT` statements into tables and views in your warehouse, in the right order, with tests and documentation beside them.\n\n### Models and references\nA **model** is one `SELECT` in one file. Inside it you write `ref('other_model')` in double braces instead of a table name, and `source(...)` for raw tables. From these dbt builds a dependency graph and runs models in order, and the same code works in development and production schemas.\n\n### Layers\n- **Staging**: one model per source table. Rename, cast, clean. No joins.\n- **Intermediate**: reusable joins and calculations.\n- **Marts**: the tables people query, built around business things.\n\n### Materialisations\nA **view**, the default, stores only the query. A **table** is rebuilt on each run. **Incremental** processes only new or changed rows. **Ephemeral** is inlined into the models that use it.\n\nStart with views, move to tables when reads are slow, and to incremental when rebuilds are too slow or costly.\n\n### Incremental care\nYou give a filter, inside `is_incremental()`, and usually a `unique_key` so changed rows are updated rather than duplicated. Filtering on \"newer than the latest row I have\" misses records that arrive late, so reprocess a window of recent days. Rebuild fully when the logic changes.\n\n### Commands\nName models by layer, for example starting with `stg_` or `fct_`, so a reader knows what to expect. `dbt run` builds models, `dbt test` runs tests, `dbt build` does both in dependency order, so a failed test stops what depends on it.\n\n### Common mistakes\nHard-coded table names, business logic copied into several models, and believing a successful run means correct numbers.",
  example: { kind: "sql", setup: r`CREATE TABLE raw_orders("ID" int, "Status" text, amount_paise int, loaded date); INSERT INTO raw_orders VALUES (1,'PAID',50000,'2026-03-01'),(2,'Paid',120000,'2026-03-02'); CREATE TABLE orders_mart(order_id int PRIMARY KEY, status text, amount numeric, loaded date); INSERT INTO orders_mart VALUES (1,'paid',500,'2026-03-01');`,
      code: r`-- what an incremental run does: take recent rows, then insert or update by key
INSERT INTO orders_mart
SELECT "ID", lower("Status"), amount_paise / 100.0, loaded
FROM raw_orders
WHERE loaded >= (SELECT max(loaded) FROM orders_mart) - 1
ON CONFLICT (order_id) DO UPDATE
SET status = excluded.status, amount = excluded.amount, loaded = excluded.loaded;
SELECT order_id, status, amount FROM orders_mart ORDER BY order_id;`,
      output: "order_id | status | amount\n1 | paid | 500\n2 | paid | 1200",
      steps: ["The staging logic renames, lower-cases and converts paise to rupees.", "The filter looks back one extra day, to catch rows that arrive late.", "`ON CONFLICT` plays the part of `unique_key`: order 1 is updated, not duplicated.", "Running it again would leave the same two rows."] },
  practice: [
    { kind: "choice", prompt: "A mart is queried all day and takes 40 seconds as a view. What is the usual next step?",
      options: ["Materialise it as a table", "Change it to an ephemeral model", "Remove its tests", "Query the raw data"],
      answer: [0], why: "A table stores the result, so each read no longer repeats the work." },
    { kind: "sql", prompt: "Write the staging `SELECT` for `raw_users`: columns `user_id` (from `UID`), `email` lower-cased and trimmed, and `signup_date` as a date. Order by `user_id`.", setup: r`CREATE TABLE raw_users("UID" text, "Email" text, signed_up_at timestamp); INSERT INTO raw_users VALUES ('2',' B@X.COM ','2026-03-02 10:00'),('1','a@x.com','2026-03-01 23:59');`, ordered: true,
      starter: r`SELECT * FROM raw_users`,
      solution: r`SELECT "UID"::int AS user_id, lower(trim("Email")) AS email, signed_up_at::date AS signup_date FROM raw_users ORDER BY user_id` },
    { kind: "sql", prompt: "This incremental filter takes only rows newer than the latest in the target, so a late row dated the same day or earlier is lost. Take rows from 3 days before the latest, and only those not already in the target. Return `id`, ordered.", setup: r`CREATE TABLE target(id int, day date); CREATE TABLE source(id int, day date); INSERT INTO target VALUES (1,'2026-03-10'); INSERT INTO source VALUES (1,'2026-03-10'),(2,'2026-03-10'),(3,'2026-03-08'),(4,'2026-03-01'),(5,'2026-03-11');`, ordered: true, bug: true,
      starter: r`SELECT id FROM source WHERE day > (SELECT max(day) FROM target) ORDER BY id`,
      solution: r`SELECT id FROM source s WHERE day >= (SELECT max(day) FROM target) - 3 AND NOT EXISTS (SELECT 1 FROM target t WHERE t.id = s.id) ORDER BY id` },
  ],
  held: { kind: "choice", prompt: "What does `ref('stg_orders')` give you that a typed table name does not?",
      options: ["Build order from dependencies and the right schema in each environment", "It caches the staging table, so every later model that reads it runs faster", "It tests the table for nulls and duplicates before each use", "It copies the table into your schema so it cannot change"],
      answer: [0], why: "dbt reads the references to build the graph and resolves names per target." },
  interview: [
    { q: "What does dbt add over a folder of SQL scripts?",
      weak: "It runs SQL faster.",
      strong: "Dependencies from ref so things run in order, one definition reused, tests and documentation beside the code, separate environments, and version control with review. The database still does the computing.",
      points: ["dependency graph", "tests and docs", "software practices"],
      followups: [["When would you make a model incremental?", "When a full rebuild is too slow or costly and new or changed rows can be identified reliably."], ["What can go wrong with it?", "Late or updated rows are missed, duplicates appear without a unique key, and logic changes need a full refresh."], ["How would you catch that?", "Reconcile totals against the source for closed periods, and test key uniqueness."]] },
    { q: "What belongs in a staging model?",
      weak: "All the business logic.",
      strong: "Only light cleaning of one source: names, types, units and obvious duplicates. Joins and business rules come later, so each rule lives in one place.",
      points: ["one source", "no business joins"] },
  ],
  checked: {"source": "dbt documentation: Materializations and Incremental models", "url": "https://docs.getdbt.com/docs/build/materializations", "date": "24 December 2026"},
});
