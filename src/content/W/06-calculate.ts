import { c, r } from '../schema';
import { ALL_REGIONS, COLUMNS, NORTH, ROWS, SALES } from '../dax-data';
export default c({
  title: "CALCULATE",
  depth: "working",
  understand: {
    what: "`CALCULATE(measure, filters...)` evaluates a measure after changing the filter context: adding a filter, replacing one, or removing one with `ALL`.",
    why: "Comparisons such as this region against all regions need a different set of rows from the one on screen.",
    how: "A filter like `Sales[region] = \"North\"` replaces any existing filter on that column. `ALL(column)` removes filters on it. `KEEPFILTERS` adds instead of replacing.",
    when: "Fixed comparisons, totals for a denominator, previous periods.",
    alternatives: "A SQL subquery or window function with a different WHERE.",
    misleads: "A CALCULATE filter overrides the slicer on the same column, so a user picks South and still sees North's figure.",
    code: r`North sales = CALCULATE([Sales], Sales[region] = "North")`,
  },
  practice: [
    { kind: "explore", prompt: "Set the region slicer to South, then switch between the measures.", columns: COLUMNS, rows: ROWS, slicers: ['region', 'month'], measures: [SALES, NORTH, ALL_REGIONS] },
    { kind: "choice", prompt: "The region slicer is on South. What does **North sales** show in the table above, over both months?", options: ["The North total, 1250", "Blank, because North and South cannot both be true", "The South total, 950"], answer: [0], why: "The filter inside CALCULATE replaces the slicer's filter on `region`." },
  ],
  interview: [{ q: "What does CALCULATE do?", weak: "It calculates a measure.",
    strong: "It changes the filter context and then evaluates the expression. Filters passed to it replace existing filters on the same columns unless wrapped in KEEPFILTERS, and ALL removes filters. That is how I get fixed comparisons and denominators.",
    points: ["modifies filter context", "replaces same-column filters", "ALL removes"] }],
  apply: [["E-commerce", "Sales of one category beside total sales."], ["Customer support", "Urgent tickets as a share of all."], ["HR", "Attrition of one team against the company."]],
  cards: [["Does a CALCULATE filter add to or replace a slicer on the same column?", "Replaces, unless KEEPFILTERS is used."], ["What does ALL do inside CALCULATE?", "Removes filters from the given table or column."]],
  more: "Microsoft Learn: CALCULATE function (DAX).",
});
