import { c, r } from '../schema';
export default c({
  title: "PySpark",
  depth: "conceptual",
  understand: {
    what: "Python interface to Spark, which processes data split across many machines.",
    why: "For data too large for one machine.",
    how: "DataFrame operations are lazy; an action runs the plan. Grouping and joining shuffle data between machines, which is the expensive part.",
    when: "When pandas, DuckDB or the warehouse can no longer cope.",
    alternatives: "DuckDB or Polars on one machine; SQL in the warehouse.",
    misleads: "collect() on a large table crashes the driver. One very common key leaves one machine doing most of the work.",
    code: r`df.filter(F.col("status") == "paid").groupBy("city").agg(F.sum("amount")).show()`,
  },
  interview: [{ q: "Why is your Spark job slow?", weak: "Add more machines.",
    strong: "I read the plan and stages: a large shuffle, a skewed key or too many small files. Fixes include filtering early, broadcasting the small table and salting the skewed key.",
    points: ["shuffle", "skew", "broadcast and filter early"] }],
  cards: [["What triggers execution?", "An action such as show, count or write."], ["What is a broadcast join?", "Sending the small table to every machine to avoid a shuffle."]],
  more: "Databricks Free Edition guide in Tool guides.",
});
