import { c } from '../schema';
export default c({
  title: "Pivot tables",
  depth: "working",
  understand: {
    what: "A pivot table groups rows and aggregates them by dragging fields into Rows, Columns, Values and Filters.",
    why: "It answers a new question in seconds without formulas.",
    how: "Turn the data into a table first (Ctrl+T) so new rows are included, then Insert > PivotTable. Check each value field shows Sum or Count as intended, and refresh after data changes.",
    when: "Exploring, and simple recurring summaries.",
    alternatives: "SUMIFS blocks, SQL GROUP BY, pandas pivot_table.",
    misleads: "A column with one text value defaults to Count instead of Sum. A pivot does not refresh itself. Averaging an already-averaged column weights small groups like large ones.",
  },
  practice: [
    { kind: "file", prompt: "From **sales.csv** (cleaned) and **targets.csv**, build a pivot of paid amount by region and month and compare it with the targets.", files: ["sales.csv", "targets.csv"],
      checks: [
        { ask: "Region-month combinations where paid sales beat the target (of 24)", expect: "16",
          sql: "WITH a AS (SELECT INITCAP(TRIM(region)) region, LEFT(order_date, 7) AS month, SUM(amount::numeric) total FROM (SELECT DISTINCT * FROM sales) s WHERE status = 'paid' GROUP BY 1, 2) SELECT COUNT(*) FROM targets t LEFT JOIN a USING (region, month) WHERE COALESCE(a.total, 0) > t.target::numeric",
          pandas: "s = pd.read_csv('sales.csv').drop_duplicates()\ns = s[s.status == 'paid']\ns = s.assign(region=s.region.str.strip().str.title(), month=s.order_date.str[:7])\nm = pd.read_csv('targets.csv').merge(s.groupby(['region', 'month'], as_index=False).amount.sum(), how='left', on=['region', 'month'])\nint((m.amount.fillna(0) > m.target).sum())" },
        { ask: "Total of all targets", expect: "242500", sql: "SELECT SUM(target::numeric) FROM targets", pandas: "pd.read_csv('targets.csv').target.sum()" },
      ] },
  ],
  interview: [{ q: "Your pivot total is lower than the finance figure. What do you check?", weak: "Refresh and hope.",
    strong: "Refresh, then the source range covers all rows, filters and slicers that are on, the value field is Sum, numbers stored as text, and what finance includes: taxes, refunds, the date used. I reconcile to one number both sides agree on and list each difference.",
    points: ["refresh and range", "filters", "definition of the number"] }],
  apply: [["Customer support", "Tickets by week and category."], ["Education", "Average score by class and subject."], ["Cybersecurity", "Alerts by source and severity."]],
  cards: [["Why make the source a table first?", "New rows join the pivot on refresh."], ["Why might Values show Count?", "The column contains text or blanks."]],
  more: "Microsoft Support: Create a PivotTable.",
});
