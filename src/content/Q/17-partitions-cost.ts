import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Partitions and bytes scanned",
  depth: "conceptual",
  level: { ai: 1 },
  understand: {
    what: "Partitioning splits a large table by a key such as date so queries read only the needed parts. Cloud warehouses such as BigQuery charge by bytes scanned.",
    why: "A careless query on a large table can be slow and expensive.",
    how: "Filter on the partition column to prune. Columnar storage reads only selected columns, so avoid `SELECT *`. Clustering orders data within partitions.",
    when: "Large, time-ordered tables such as events and transactions.",
    misleads: "`LIMIT` does not reduce bytes scanned in a columnar warehouse.",
    code: `SELECT user_id, event
FROM events
WHERE event_date BETWEEN '2026-03-01' AND '2026-03-07';`,
  },
  practice: [{ kind: "choice", prompt: "Which changes reduce the bytes a BigQuery query scans?", options: ["Select only the columns you need", "Filter on the partition column", "Add LIMIT 10", "Order the result"], answer: [0, 1], why: "Columns and partitions decide what is read." }],
  interview: [{ q: "Your warehouse bill rose sharply. What do you look for?", weak: "Buy a bigger warehouse.",
    strong: "Find the most expensive queries and who runs them, check for SELECT *, missing partition filters and frequent dashboard refreshes, then add partitioning or summary tables and set limits or alerts.",
    points: ["find top queries", "columns and partitions", "summary tables", "quotas and alerts"] }],
  apply: [["E-commerce", "Clickstream partitioned by day."], ["Banking", "Transactions partitioned by month."], ["Cybersecurity", "Logs where only recent days are queried."]],
  cards: [["Does LIMIT reduce scan cost in BigQuery?", "Generally no."], ["What is partition pruning?", "Skipping partitions the filter excludes."]],
  more: "BigQuery docs: partitioned tables and cost control.",
});
