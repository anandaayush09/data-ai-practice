import { d, r } from '../../schema';
export default d({
  teach: "A control total is an independent figure your result must agree with. It turns \"I think it is right\" into \"I checked it\".\n\n### What to compare\n- **Row counts** in, out and rejected.\n- **Sum of amounts** before and after each step.\n- A figure from **another system**, such as payments received or the finance ledger.\n- **Parts against the whole**: categories must add to the total.\n\n### The bridge\nWhen two figures differ, do not pick one. Walk from one to the other: cancelled orders, refunds, tax, timing at month end, currency, test accounts, duplicates. Each line has an amount, and what remains unexplained should be close to zero.\n\n### Make it live\nPut the check in the workbook: `=IF(ABS(report - source) < 1, \"OK\", \"CHECK\")`. Use a tolerance for rounding and never compare decimals for exact equality. Show the status beside the headline figure.\n\n### Where to start when it fails\n1. Is it the same period and time zone?\n2. Is it the same definition: gross or net, ordered or delivered?\n3. Did every source file load?\n4. Are there duplicates or unmatched keys?\n\nSplit the difference by day or by region. A gap concentrated in one place names its own cause.\n\nAgree the tolerance before you look at the difference, so that it is not chosen to make the check pass.\n\n### Common mistakes\n- Checking a total against itself, such as the same data summed twice.\n- Forcing agreement with an adjustment line that has no reason.\n- Checking once when the report is built and never again.\n\nSay in the report what was checked, against what, and what is left unexplained.",
  example: { kind: "sheet", data: [["Item", "Amount"], ["Orders booked", "4200"], ["Cancelled", "-200"], ["Refunds", "-80"], ["Finance figure", "3900"]],
      code: r`B7: =B2+B3+B4
B8: =B7-B5
B9: =IF(ABS(B8)<1,"OK","CHECK")`,
      output: "B7: 3920\nB8: 20\nB9: CHECK",
      steps: ["Start from the booked figure and remove what finance does not count.", "The difference left is the unexplained part.", "20 is still unexplained, so the status says to check, not that the report is wrong."] },
  practice: [
    { kind: "sheet", prompt: "In **D2**, show `OK` if the region figures add to the total in B5 within 1, otherwise `CHECK`.", data: [["Region", "Sales", "", "Status"], ["N", "100"], ["S", "200"], ["E", "300"], ["Total", "600"]], answers: {"D2": {"solution": "=IF(ABS(SUM(B2:B4)-B5)<1,\"OK\",\"CHECK\")", "expect": "OK"}} },
    { kind: "sheet", prompt: "Your figure is 500, finance has 455. Refunds are 30 and test orders 10. In **B6**, return the amount still unexplained.", data: [["Line", "Amount"], ["Mine", "500"], ["Refunds", "30"], ["Test orders", "10"], ["Finance", "455"]], answers: {"B6": {"solution": "=B2-B3-B4-B5", "expect": "5"}} },
    { kind: "choice", prompt: "A colleague proves a dashboard total by summing the same query export in Excel and getting the same number. Why is this weak?",
      options: ["Both figures come from one source, so a wrong filter or join would appear in both", "Excel rounds differently from the database, so the two can never be compared", "A dashboard total is always calculated after the export has been taken", "Sums in Excel skip the first row of an export, which hides differences"],
      answer: [0], why: "A check is only as good as its independence." },
  ],
  held: { kind: "sheet", prompt: "Daily figures: source in B and report in C. In **E2**, return the date number (column A) of the first day that disagrees.", data: [["Day", "Source", "Report", "", "First bad"], ["1", "50", "50"], ["2", "60", "60"], ["3", "70", "65"], ["4", "80", "90"]], answers: {"E2": {"solution": "=INDEX(A2:A5,MATCH(TRUE,B2:B5<>C2:C5,0))", "expect": "3"}} },
  interview: [
    { q: "How do you know your number is right?",
      weak: "I checked the formula twice.",
      strong: "I reconcile it with an independent source, check row counts through each step, confirm parts add to the whole, look at a few raw records, and state the definition and any unexplained difference.",
      points: ["independent source", "counts", "definition", "residual"],
      followups: [["There is no second source.", "I compute it a second way, check against earlier periods and a hand sample, and say the confidence is lower."], ["The gap is 0.5 percent. Do you care?", "It depends on the decision and whether it is stable; an unexplained gap that grows matters."], ["The meeting is in ten minutes.", "I give the figure with what was and was not checked."]] },
    { q: "What is a reconciliation bridge?",
      weak: "A chart type.",
      strong: "A line-by-line walk from one figure to another, each difference named and quantified, leaving a residual.",
      points: ["itemised", "residual"] },
  ],
  checked: {"source": "Microsoft Support: SUMIFS function and error checking", "url": "https://support.microsoft.com/en-us/office/sumifs-function-c9e748f5-7ea7-455d-9406-611cebce642b", "date": "24 December 2026"},
});
