import { c, r } from '../schema';
export default c({
  title: "DuckDB and Polars",
  depth: "conceptual",
  understand: {
    what: "DuckDB is an in-process SQL database for analytics that can query files and DataFrames. Polars is a fast DataFrame library with a lazy mode that optimises the whole query.",
    why: "They handle data that makes pandas slow, on one laptop.",
    when: "Large CSV or Parquet files, or when SQL is the clearest way to say it.",
    how: "Query files directly, keep data in Parquet, and in Polars build with `scan_*` and `collect` once.",
    alternatives: "pandas for small data and ecosystem support; Spark or a warehouse beyond one machine.",
    misleads: "A benchmark on a tiny frame says little. Lazy errors appear only at `collect`.",
    code: r`duckdb.sql("SELECT region, SUM(amount) FROM 'sales.parquet' GROUP BY 1")
pl.scan_csv("sales.csv").group_by("region").agg(pl.col("amount").sum()).collect()`,
  },
  practice: [
    { kind: "python", packages: ["duckdb", "pandas"], prompt: "Write `totals(df)` using DuckDB SQL over the DataFrame `df`, returning `[(region, total), ...]` sorted by region.",
      starter: r`import duckdb
def totals(df):
    return duckdb.sql("SELECT region, amount FROM df").fetchall()`,
      solution: r`import duckdb
def totals(df):
    return duckdb.sql("SELECT region, SUM(amount)::BIGINT FROM df GROUP BY region ORDER BY region").fetchall()`,
      tests: r`import pandas as pd
d = pd.DataFrame({"region": ["S", "N", "S"], "amount": [1, 2, 3]})
assert totals(d) == [("N", 2), ("S", 4)]` },
  ],
  interview: [{ q: "Your pandas job runs out of memory. What are your options?", weak: "Get a bigger laptop.",
    strong: "Read only the columns needed with compact types, process in chunks, or move the aggregation to DuckDB or Polars lazy over Parquet. If it is beyond one machine, do it in the warehouse or Spark.",
    points: ["read less", "DuckDB or Polars", "warehouse or Spark"] }],
  apply: [["Cybersecurity", "Summarise large log files."], ["Banking", "Aggregate years of transactions."], ["Voice agents", "Analyse call event files."]],
  cards: [["What can DuckDB query directly?", "Files such as CSV and Parquet, and DataFrames."], ["What does lazy mean in Polars?", "The query is optimised and run only at collect."]],
  more: "DuckDB docs; Polars user guide.",
});
