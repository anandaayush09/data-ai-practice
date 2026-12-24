import { c, r } from '../schema';
import { COLUMNS, ROWS, SALES, SHARE } from '../dax-data';
export default c({
  title: "Share of total",
  depth: "working",
  understand: {
    what: "A part divided by a total whose filter on that dimension has been removed.",
    why: "Stakeholders ask what proportion, and the denominator decides the answer.",
    how: "`DIVIDE([Sales], CALCULATE([Sales], ALL(Sales[region])))`. Use `ALLSELECTED` when the total should respect the slicers the user chose.",
    when: "Mix, contribution and concentration questions.",
    alternatives: "Show percent of total in the visual, or `SUM(x) OVER ()` in SQL.",
    misleads: "A share can rise while the amount falls, because everything else fell faster. Always show the size beside the share.",
    code: r`Share = DIVIDE([Sales], CALCULATE([Sales], ALLSELECTED(Sales[region])))`,
  },
  practice: [
    { kind: "explore", prompt: "Pick a region, then a month. Watch the numerator follow the region slicer and the denominator ignore it.", columns: COLUMNS, rows: ROWS, slicers: ['region', 'month'], measures: [SHARE, SALES] },
    { kind: "sql", prompt: "Return `region, share` as a percentage of all sales, rounded to 1 decimal.",
      setup: "CREATE TABLE sales(region text, amount numeric); INSERT INTO sales VALUES ('North',400),('North',600),('South',600),('West',400);",
      starter: "SELECT region, SUM(amount) AS share FROM sales GROUP BY region", solution: "SELECT region, ROUND(100.0 * SUM(amount) / SUM(SUM(amount)) OVER (), 1) AS share FROM sales GROUP BY region" },
  ],
  interview: [{ q: "A product's share went up. Is that good news?", weak: "Yes, a bigger share is better.",
    strong: "Not necessarily. Share is relative: the product may be flat or falling while others fell more. I show the absolute values and the total alongside, and say which moved.",
    points: ["relative measure", "check absolute values", "which part moved"] }],
  apply: [["E-commerce", "Category mix by month."], ["Banking", "Portfolio concentration by sector."], ["Education", "Enrolment share by course."]],
  cards: [["ALL versus ALLSELECTED in a denominator?", "ALL ignores slicers on that column; ALLSELECTED keeps the user's selection."], ["What should sit beside a share?", "The absolute value."]],
  more: "Microsoft Learn: ALL and ALLSELECTED functions (DAX).",
});
