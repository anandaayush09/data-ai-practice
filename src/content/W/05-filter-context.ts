import { c } from '../schema';
import { ALL_REGIONS, COLUMNS, ROWS, SALES, SHARE } from '../dax-data';
export default c({
  title: "Filter context",
  depth: "working",
  understand: {
    what: "The set of filters in force where a measure is evaluated: from slicers, the row and column of the visual, and other visuals clicked.",
    why: "The same measure shows a different number in every cell because each cell has its own filter context.",
    how: "For any number, list the filters on it, then picture the rows that survive. The measure aggregates only those.",
    when: "Every time you read or debug a DAX result.",
    alternatives: "In SQL the same idea is the WHERE and GROUP BY of the query.",
    misleads: "A forgotten slicer or a page-level filter changes the number without any sign on the chart itself.",
  },
  practice: [
    { kind: "explore", prompt: "Change the slicers and watch which rows each measure counts.", columns: COLUMNS, rows: ROWS, slicers: ['region', 'category', 'month'], measures: [SALES, ALL_REGIONS, SHARE] },
    { kind: "choice", prompt: "With slicers region = South and month = Jan, what does `SUM(Sales[amount])` add in the table above?", options: ["450", "950", "1100", "2500"], answer: [0], why: "Only the South rows for Jan survive: 300 + 150." },
  ],
  interview: [{ q: "Explain filter context to a new analyst.", weak: "It is how DAX filters things.",
    strong: "Before a measure is calculated, the report narrows the tables to the rows that match every filter on that spot: slicers, the visual's row and column, and selections elsewhere. The measure then works on what is left. That is why one measure gives many numbers.",
    points: ["filters narrow rows first", "sources of filters", "one measure, many values"] }],
  apply: [["Healthcare", "Admissions per ward per month from one measure."], ["Education", "Pass rate by class and subject."], ["Cybersecurity", "Alert counts by source and severity."]],
  cards: [["Name three sources of filter context.", "Slicers, visual rows or columns, cross-filtering from other visuals."], ["What happens first: filtering or aggregation?", "Filtering."]],
  more: "Microsoft Learn: DAX context.",
});
