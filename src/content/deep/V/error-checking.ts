import { d, r } from '../../schema';
export default d({
  teach: "Errors are information. The aim is to find their cause and count them, not to make the cells look clean.\n\n### What the common ones mean\n- `#N/A`: a lookup found nothing.\n- `#DIV/0!`: divided by zero or an empty cell.\n- `#VALUE!`: text where a number was expected.\n- `#REF!`: a referenced cell was deleted.\n- `#NAME?`: a misspelt function or unquoted text.\n- `#SPILL!`: a result is blocked.\n\n### Silent problems are worse\nNumbers stored as text are skipped by SUM. A range that stops early ignores new rows. Neither shows an error. Compare `COUNT` (numbers) with `COUNTA` (non-empty) to find text in a number column.\n\n### Handling errors on purpose\n`IFERROR` catches everything, including mistakes you would want to see. Prefer the narrow tool: the missing-value argument of XLOOKUP, `IFNA`, or an explicit test such as `IF(B2=0, \"no sales\", A2/B2)`. Replace an error with a label that says what happened, not with 0, which enters averages as a real value.\n\n### Checks worth building\nRow count, control total, count of blanks, count of unmatched keys, and values outside a sensible range. Put them on one sheet that shows pass or fail.\n\nAn error that appears only in some rows usually points at the data in those rows. Filter to them and look for what they share before changing any formula.\n\n### Common mistakes\n- `IFERROR(x, \"\")` over a whole column.\n- Turning off the green triangle warnings without reading them.\n- Fixing the displayed cell instead of the source data.\n\nTracing precedents shows which cells feed a result, and Evaluate Formula walks through it one step at a time.",
  example: { kind: "sheet", data: [["Amount"], ["100"], ["'200"], ["300"], ["n/a"]],
      code: r`B7: =SUM(A2:A5)
B8: =COUNT(A2:A5)
B9: =COUNTA(A2:A5)
B10: =IFERROR(100/0,0)
B11: =IF(COUNT(A2:A5)=COUNTA(A2:A5),"pass","check")`,
      output: "B7: 400\nB8: 2\nB9: 4\nB10: 0\nB11: check",
      steps: ["SUM silently skips the value stored as text and the note.", "COUNT finds how many real numbers there are.", "COUNTA finds how many cells are filled.", "IFERROR turns a division by zero into a 0 that looks like a measurement.", "Comparing the two counts raises a flag."] },
  practice: [
    { kind: "sheet", prompt: "In **B2**, return the margin percentage, or `no sales` when sales is zero, without IFERROR. Sales is in C2 and margin in D2.", data: [["", "Result", "Sales", "Margin"], ["", "", "0", "0"]], answers: {"B2": {"solution": "=IF(C2=0,\"no sales\",D2/C2*100)", "expect": "no sales"}} },
    { kind: "sheet", prompt: "In **D2**, return the number of filled cells in A2:A5 that are not numbers.", data: [["Value", "", "", "Bad"], ["10"], ["ten"], ["30"], ["-"]], answers: {"D2": {"solution": "=COUNTA(A2:A5)-COUNT(A2:A5)", "expect": "2"}} },
    { kind: "choice", prompt: "A report wraps every lookup in `IFERROR(…, 0)`. Revenue fell 15 percent this month with no visible errors. What is the risk in that formula?",
      options: ["Failed lookups now count as zero sales, so missing data looks like a real fall", "IFERROR recalculates more slowly, so the figures shown may be out of date", "Zero is excluded from sums, which lowers every total by a small amount", "Lookups stop matching once they are placed inside another function"],
      answer: [0], why: "The wrapper converts a data problem into a plausible number. Count the misses first." },
  ],
  held: { kind: "sheet", prompt: "In **D2**, show `check` if more than 1 of the values in A2:A6 is missing, otherwise `ok`.", data: [["Value", "", "", "Status"], ["4"], [""], ["9"], [""], ["2"]], answers: {"D2": {"solution": "=IF(COUNTBLANK(A2:A6)>1,\"check\",\"ok\")", "expect": "check"}} },
  interview: [
    { q: "What is wrong with wrapping formulas in IFERROR?",
      weak: "Nothing, it keeps sheets tidy.",
      strong: "It hides every kind of failure, including broken references and type problems, and often substitutes a value that looks real. I handle the expected case narrowly and count the rest.",
      points: ["hides causes", "fake values", "narrow handling"],
      followups: [["What would you use for a missing lookup?", "The not-found argument or IFNA, with a visible label."], ["A total is wrong but no cell shows an error.", "Look for text numbers, short ranges, hidden filters and duplicates, using counts and a control total."], ["How do you make this routine?", "A checks sheet with pass or fail that is looked at before sending."]] },
    { q: "How do you find where #REF! came from?",
      weak: "Delete the cell.",
      strong: "Trace precedents, look for a deleted row or sheet in the formula, restore with undo or version history, and prefer structured references that survive edits.",
      points: ["trace", "deleted reference"] },
  ],
  checked: {"source": "Microsoft Support: Detect errors in formulas", "url": "https://support.microsoft.com/en-us/office/detect-errors-in-formulas-3a8acca5-1d61-4702-80e0-99a36a2822c1", "date": "24 December 2026"},
});
