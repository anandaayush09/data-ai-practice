import { c } from '../schema';
const D = "CREATE TABLE sales(month date, amount numeric); INSERT INTO sales VALUES ('2025-10-01',200),('2025-11-01',260),('2025-12-01',180),('2026-10-01',230),('2026-11-01',299),('2026-12-01',207);";
export default c({
  title: "Seasonality and comparisons",
  depth: "working",
  understand: {
    what: "Regular patterns by hour, weekday, month or festival, and comparing a period with the right earlier one.",
    why: "A normal seasonal dip can be mistaken for a problem, or growth for an achievement.",
    how: "Compare year on year or with the same weekday, align moving festivals, use equal-length periods, and show a longer history.",
    when: "Any change over time.",
    alternatives: "Decomposition or a forecast as the baseline.",
    misleads: "Month lengths and weekend counts differ. A festival that moves makes year-on-year months incomparable. One unusual base period distorts the growth figure.",
  },
  practice: [
    { kind: "sql", prompt: "Return `month, yoy_pct`: growth against the same month a year earlier, rounded to 1 decimal, for 2026 only.", setup: D, ordered: true,
      starter: "SELECT month, 0 AS yoy_pct FROM sales WHERE month >= '2026-01-01' ORDER BY month",
      solution: "SELECT n.month, ROUND(100.0 * (n.amount - p.amount) / p.amount, 1) AS yoy_pct FROM sales n JOIN sales p ON p.month = n.month - INTERVAL '1 year' ORDER BY n.month" },
  ],
  interview: [{ q: "December sales are down 30% on November. Is that bad?", weak: "Yes, 30% is a big fall.",
    strong: "It depends on the usual pattern. If November has the festival sales, a December fall is normal; I compare with last December and the typical November to December change, and adjust for days.",
    points: ["usual pattern", "year on year", "equal periods"] }],
  apply: [["Travel", "Holiday booking peaks."], ["Education", "Admission season."], ["E-commerce", "Festival sales."]],
  cards: [["A fair weekly comparison?", "The same weekdays."], ["What distorts year-on-year growth?", "An unusual base period or a moved festival."]],
  more: "Practical Time Series: patterns in time series.",
});
