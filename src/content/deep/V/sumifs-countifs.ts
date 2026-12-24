import { d, r } from '../../schema';
export default d({
  teach: "SUMIFS and COUNTIFS answer \"how much\" and \"how many\" for rows meeting every condition. They build most summary blocks in business reporting.\n\n### Shape\n`SUMIFS(sum_range, range1, test1, range2, test2)`. The thing to add comes **first**. `COUNTIFS` has only the pairs. Every range must be the same size and start on the same row.\n\n### Conditions\n- A value: `\"paid\"` or a cell, `E2`.\n- A comparison, written as text: `\">=100\"`, or joined to a cell, `\">=\"&E1`.\n- A date window uses two pairs on the same column: on or after the start, and before the next period.\n- `*` matches any run of characters.\n- `\"\"` matches empty cells.\n\nAll conditions must hold. For \"north or south\", add two SUMIFS or use an array of tests.\n\n### Absolute references\nLock the data ranges with `$` and leave the label cell free, so one formula can be copied across a block.\n\n### Reconcile\nA summary by category shows only the rows that fit a category. Add a control cell: grand total minus the sum of the summary minus the deliberately excluded rows. It should read zero. When it does not, list the values that matched nothing.\n\n`AVERAGEIFS`, `MINIFS` and `MAXIFS` follow the same pattern. `AVERAGEIFS` gives an error when nothing matches, so decide what the report should say then.\n\n### Common mistakes\n- A status typed two ways, such as `Paid` with a trailing space.\n- Whole numbers stored as text, which are ignored by sums.\n- Ranges that stop before new rows. An Excel table grows with the data.\n- Using an end date with `<=` when the column holds times, which drops the last day.",
  example: { kind: "sheet", data: [["Date", "City", "Amount"], ["2026-01-05", "Pune", "400"], ["2026-01-31", "Goa", "250"], ["2026-02-01", "Pune", "300"], ["2026-02-14", "Pune", "150"]],
      code: r`B7: =SUMIFS(C2:C5,B2:B5,"Pune")
B8: =COUNTIFS(B2:B5,"Pune",C2:C5,">=300")
B9: =SUMIFS(C2:C5,A2:A5,">="&DATE(2026,1,1),A2:A5,"<"&DATE(2026,2,1))`,
      output: "B7: 850\nB8: 2\nB9: 650",
      steps: ["The first adds every Pune row.", "The second counts Pune rows of at least 300.", "The third takes January as a window: from its first day up to, but not including, February."] },
  practice: [
    { kind: "sheet", prompt: "In **E2**, count the orders above the limit typed in D2.", data: [["Order", "Amount", "", "Limit", "Count"], ["1", "90", "", "100"], ["2", "150"], ["3", "400"], ["4", "100"]], answers: {"E2": {"solution": "=COUNTIFS(B2:B5,\">\"&D2)", "expect": "2"}} },
    { kind: "sheet", prompt: "In **E2**, total the amounts for the North region that are **not** cancelled.", data: [["Region", "Status", "Amount", "", "Total"], ["North", "paid", "500"], ["North", "cancelled", "700"], ["South", "paid", "900"], ["North", "pending", "200"]], answers: {"E2": {"solution": "=SUMIFS(C2:C5,A2:A5,\"North\",B2:B5,\"<>cancelled\")", "expect": "700"}} },
    { kind: "sheet", prompt: "A colleague’s summary totals North and South only. In **E2**, return how much of the column belongs to **neither**, so the gap is visible.", data: [["Region", "Amount", "", "", "Unmatched"], ["North", "500"], ["Nrth", "120"], ["South", "900"], ["", "80"]], answers: {"E2": {"solution": "=SUM(B2:B5)-SUMIFS(B2:B5,A2:A5,\"North\")-SUMIFS(B2:B5,A2:A5,\"South\")", "expect": "200"}} },
  ],
  held: { kind: "sheet", prompt: "In **E2**, total the sales from the date in D2 onwards for the shop `A`.", data: [["Date", "Shop", "Sales", "From", "Total"], ["2026-03-01", "A", "100", "2026-03-02"], ["2026-03-02", "A", "200"], ["2026-03-03", "B", "400"], ["2026-03-04", "A", "300"]], answers: {"E2": {"solution": "=SUMIFS(C2:C5,A2:A5,\">=\"&D2,B2:B5,\"A\")", "expect": "500"}} },
  interview: [
    { q: "How do you total one month from a column of dates?",
      weak: "Filter by the month name.",
      strong: "Two conditions on the date column: on or after the first day, and before the first day of the next month. That includes times on the last day and works across years.",
      points: ["two bounds", "exclusive end", "year aware"],
      followups: [["The dates are stored as text. What happens?", "Comparisons miss them; I convert them at import and count how many failed."], ["The month must be chosen by a cell.", "Join the operator to the cell and compute the next month with EDATE."], ["How do you show it is right?", "The monthly totals should add to the column total, and I check one month against the source."]] },
    { q: "SUMIFS or a pivot table?",
      weak: "Whichever is quicker.",
      strong: "SUMIFS for a fixed layout others rely on; a pivot for exploring and changing the breakdown. Either way I reconcile to the raw total.",
      points: ["fixed report", "exploration"] },
  ],
  checked: {"source": "Microsoft Support: SUMIFS function", "url": "https://support.microsoft.com/en-us/office/sumifs-function-c9e748f5-7ea7-455d-9406-611cebce642b", "date": "24 December 2026"},
});
