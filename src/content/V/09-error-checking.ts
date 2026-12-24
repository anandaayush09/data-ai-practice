import { c, r } from '../schema';
export default c({
  title: "Error checking",
  depth: "working",
  understand: {
    what: "Finding and handling bad values: `ISNUMBER`, `ISBLANK`, `IFERROR`, `TRIM`, and tracing which cells feed a formula.",
    why: "One text value in a number column quietly changes a total.",
    how: "Count what should be numbers with `COUNT` against `COUNTA`. Handle only the error you expect (`IFNA` for missing lookups) and flag it.",
    when: "Before trusting any imported or hand-typed data.",
    alternatives: "Power Query type errors, data validation on entry.",
    misleads: "Wrapping everything in `IFERROR(..., 0)` turns real problems into zeros that look like data.",
    code: r`=COUNTA(B2:B100) - COUNT(B2:B100)   ' text or other non-numbers
=IFNA(XLOOKUP(A2, D:D, E:E), "missing id")`,
  },
  practice: [
    { kind: "sheet", prompt: "In D2 count the entries in B that are not numbers. In D3 add the numbers, and in D4 show `check` if D2 is above zero, else `ok`.",
      data: [["Id", "Amount"], ["1", "100"], ["2", "n/a"], ["3", "250"], ["4", "pending"]],
      answers: { D2: { solution: "=COUNTA(B2:B5)-COUNT(B2:B5)", expect: "2" }, D3: { solution: "=SUM(B2:B5)", expect: "350" }, D4: { solution: '=IF(D2>0,"check","ok")', expect: "check" } } },
  ],
  interview: [{ q: "What is wrong with `IFERROR(formula, 0)`?", weak: "Nothing, it keeps the sheet clean.",
    strong: "It hides every error, including broken references and bad data, and the zero then flows into totals and averages. I handle the one expected case, show it as missing, and count how many there are.",
    points: ["hides unrelated errors", "zero pollutes totals", "count exceptions"] }],
  apply: [["Banking", "Flag non-numeric amounts in a branch upload."], ["Healthcare", "Catch impossible ages before analysis."], ["Recruiting", "List applications with no contact field."]],
  cards: [["COUNT versus COUNTA?", "COUNT counts numbers; COUNTA counts non-empty cells."], ["Which function handles only a missing lookup?", "IFNA."]],
  more: "Microsoft Support: Detect errors in formulas.",
});
