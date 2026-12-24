import { d, r } from '../../schema';
export default d({
  teach: "A pivot table groups rows and summarises them by dragging fields. It is the fastest way to ask a new question of a table.\n\n### The four areas\n**Rows** and **Columns** are the groups. **Values** is what is calculated. **Filters** limit the whole table.\n\n### Choose the calculation\nExcel defaults to **Sum** for numbers and **Count** when a column has text or blanks. If a sum shows as a count, the column has a problem. Use distinct count, via the data model, for customers rather than rows.\n\n### Show values as\nPercent of column total, percent of row total, running total and difference from a previous period answer most follow-ups without new formulas.\n\n### Ratios\nA margin percentage must be total margin divided by total sales. Averaging a margin column gives each row equal weight, however small. Use a calculated field or compute from the two sums.\n\n### Keep it correct\nA pivot does **not** update by itself: refresh after the data changes. Base it on an Excel table so new rows are included. Check the filters: a hidden item is excluded from the total.\n\nSlicers make filters visible to the reader, which is safer than filters hidden inside the field list. One slicer can drive several pivots built on the same data.\n\n### Common mistakes\n- Grouping dates by month only, which adds January of two years together. Group by year and month.\n- Leaving an old filter on.\n- Typing numbers next to the pivot, which move away from their rows after a refresh.\n- Trusting the total without comparing it to the source.\n\nDouble-click any value to list the rows behind it. That is the quickest way to explain a surprising number.",
  example: { kind: "sheet", data: [["Month", "Region", "Sales", "Margin"], ["Jan", "North", "1000", "100"], ["Jan", "South", "100", "50"], ["Feb", "North", "500", "100"]],
      code: r`B6: =SUMIFS(C2:C4,A2:A4,"Jan")
B7: =ROUND(SUM(D2:D4)/SUM(C2:C4)*100,1)
B8: =ROUND(AVERAGE(D2/C2,D3/C3,D4/C4)*100,1)
B9: =COUNTA(UNIQUE(B2:B4))`,
      output: "B6: 1100\nB7: 15.6\nB8: 26.7\nB9: 2",
      steps: ["A pivot with Month in Rows does this sum for every month.", "The overall margin divides the two totals.", "Averaging the row percentages gives a very different figure, because the small row counts as much as the large one.", "A distinct count of regions, not a count of rows."] },
  practice: [
    { kind: "choice", prompt: "A pivot shows \"Count of Amount\" where you expected a sum. What is the likeliest reason?",
      options: ["Some cells in the amount column hold text or are blank", "The pivot has more than one field in the rows area", "The source range is formatted as an Excel table", "Sums are only offered for columns of whole numbers"],
      answer: [0], why: "Excel picks count when the column is not purely numeric. Fix the data rather than only changing the setting." },
    { kind: "sheet", prompt: "In **E2**, return the North share of all sales as a percentage, rounded to 1 decimal.", data: [["Region", "Sales", "", "", "North %"], ["North", "300"], ["South", "500"], ["North", "100"]], answers: {"E2": {"solution": "=ROUND(SUMIFS(B2:B4,A2:A4,\"North\")/SUM(B2:B4)*100,1)", "expect": "44.4"}} },
    { kind: "choice", prompt: "A pivot grouped by month shows January far higher than any other month, and the data runs from January 2025 to January 2027. What is wrong?",
      options: ["It groups by month name only, so several Januaries are added together", "January has more days than the months it is being compared with", "The pivot needs to be refreshed before months can be compared", "Sales in the first month of a year are always counted twice"],
      answer: [0], why: "Add the year to the grouping." },
  ],
  held: { kind: "sheet", prompt: "In **E2**, return the overall average order value: total sales divided by total orders, rounded to 1 decimal.", data: [["Store", "Sales", "Orders", "", "AOV"], ["A", "900", "3"], ["B", "100", "2"]], answers: {"E2": {"solution": "=ROUND(SUM(B2:B3)/SUM(C2:C3),1)", "expect": "200"}} },
  interview: [
    { q: "Your pivot total is lower than the finance figure. What do you check?",
      weak: "I rebuild the pivot.",
      strong: "Whether it was refreshed, whether the source range covers all rows, filters and hidden items, the status rules used, amounts stored as text, and the timing difference in how finance counts.",
      points: ["refresh and range", "filters", "definition"],
      followups: [["How do you see which rows make a figure?", "Double-click the value to list them."], ["Finance includes refunds differently.", "Agree one definition and show both figures with the bridge between them."], ["How do you stop it recurring?", "Base the pivot on a table or query and keep a control cell against the source total."]] },
    { q: "Why not average a percentage column?",
      weak: "It is fine for a quick view.",
      strong: "It weights every row equally. A ratio should be the sum of numerators over the sum of denominators.",
      points: ["weights", "ratio of sums"] },
  ],
  checked: {"source": "Microsoft Support: Create a PivotTable to analyse worksheet data", "url": "https://support.microsoft.com/en-us/office/create-a-pivottable-to-analyze-worksheet-data-a9a84538-bfe9-40a9-a8e9-f99134456576", "date": "24 December 2026"},
});
