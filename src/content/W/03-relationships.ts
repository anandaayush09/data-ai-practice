import { c } from '../schema';
export default c({
  title: "Relationships and grain",
  depth: "working",
  understand: {
    what: "Grain is what one row stands for. A relationship links a key on the one side to many rows on the other and carries filters across.",
    why: "Most wrong totals in dashboards come from mixing grains.",
    how: "State each table's grain in a sentence. Use one-to-many, single direction. For monthly targets against daily sales, relate both to shared date and region dimensions.",
    when: "Whenever two tables meet.",
    alternatives: "Aggregate to the common grain before loading.",
    misleads: "Joining monthly targets onto daily rows repeats the target on every row. Both-direction filtering can give ambiguous results that change with the visual.",
  },
  practice: [
    { kind: "sql", bug: true, prompt: "This compares sales with targets but the target is inflated. Fix it so each region shows `region, sales, target` once.",
      setup: "CREATE TABLE sales(region text, amount numeric); INSERT INTO sales VALUES ('North',300),('North',500),('South',200); CREATE TABLE targets(region text, target numeric); INSERT INTO targets VALUES ('North',700),('South',400);",
      starter: "SELECT s.region, SUM(s.amount) AS sales, SUM(t.target) AS target\nFROM sales s JOIN targets t USING (region)\nGROUP BY s.region",
      solution: "SELECT s.region, s.sales, t.target FROM (SELECT region, SUM(amount) AS sales FROM sales GROUP BY region) s JOIN targets t USING (region)" },
  ],
  interview: [{ q: "Your target card shows a figure many times too large. Why?", weak: "Power BI has a bug with targets.",
    strong: "The target is at a coarser grain than the table it is joined to, so it is counted once per detail row. I keep targets in their own fact table related to shared dimensions, and hide them below the grain they exist at.",
    points: ["grain mismatch", "separate fact table", "shared dimensions"] }],
  apply: [["Manufacturing", "Monthly capacity against hourly output."], ["HR", "Yearly budget against monthly salaries."], ["Travel", "Route targets against individual bookings."]],
  cards: [["Define grain.", "What one row of a table represents."], ["Default relationship in a star?", "One-to-many, single direction from dimension to fact."]],
  more: "Microsoft Learn: Model relationships in Power BI Desktop.",
});
