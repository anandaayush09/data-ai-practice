import { c, r } from '../schema';
export default c({
  title: "Measures and calculated columns",
  depth: "working",
  understand: {
    what: "A calculated column is worked out row by row at refresh and stored. A measure is worked out when a visual asks, over the rows currently filtered.",
    why: "Ratios computed the wrong way give wrong totals.",
    how: "Use a column for something you slice or group by (price band). Use a measure for anything aggregated. Build ratios from summed parts with `DIVIDE`.",
    when: "Measures by default.",
    alternatives: "Compute columns in Power Query or SQL, which compresses better than DAX columns.",
    misleads: "Averaging a per-row margin percentage weighs a tiny order like a huge one. A measure's total row is recalculated over all rows, so it need not equal the sum of the rows shown.",
    code: r`Margin % = DIVIDE(SUM(Sales[profit]), SUM(Sales[revenue]))`,
  },
  practice: [
    { kind: "sql", bug: true, prompt: "`margin_pct` here averages row percentages. Return the true overall margin percentage, rounded to 1 decimal.",
      setup: "CREATE TABLE sales(revenue numeric, profit numeric); INSERT INTO sales VALUES (100,50),(900,90);",
      starter: "SELECT ROUND(AVG(100.0 * profit / revenue), 1) AS margin_pct FROM sales",
      solution: "SELECT ROUND(100.0 * SUM(profit) / SUM(revenue), 1) AS margin_pct FROM sales" },
  ],
  interview: [{ q: "When do you use a calculated column and when a measure?", weak: "Whichever works.",
    strong: "A column when I need the value on each row to filter or group by; it takes memory and is fixed at refresh. A measure for aggregations that must respond to filters, especially ratios, which I build from summed numerator and denominator.",
    points: ["row context and storage", "responds to filters", "ratio of sums"] }],
  apply: [["E-commerce", "Return rate that stays right at any level."], ["Customer support", "Share of tickets resolved in time."], ["Banking", "Default rate by branch and overall."]],
  cards: [["When is a calculated column evaluated?", "At data refresh."], ["How should a ratio be built?", "Divide the sum of numerators by the sum of denominators."]],
  more: "Microsoft Learn: Calculated columns and measures in DAX.",
});
