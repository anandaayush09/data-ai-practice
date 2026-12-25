import { c, r } from '../schema';
export default c({
  title: "Conditional formatting",
  depth: "working",
  understand: {
    what: "Formatting applied by a rule: a colour, bar or icon when a cell or a formula meets a condition.",
    why: "It points the reader at the rows that need action.",
    how: "For whole rows, use a formula rule written for the first row, locking the column but not the row, such as `=$C2>$D2`.",
    when: "Exceptions: overdue, below target, duplicated.",
    alternatives: "A filtered exception list, or a status column in words.",
    misleads: "A colour scale makes tiny differences look dramatic, red and green alone fail colour-blind readers, and too many rules mean nothing stands out. Rules also multiply when rows are pasted.",
    code: r`=$C2<$D2            ' highlight the row when actual is below target
=COUNTIF($A:$A, $A2)>1   ' highlight duplicated ids`,
  },
  practice: [
    { kind: "sheet", prompt: "A rule is a formula that returns TRUE or FALSE. Write in E2 and E3 the test for **actual below target** in each row, as you would in the rule.",
      data: [["Branch", "", "Actual", "Target", "Highlight?"], ["Pune", "", "80", "100"], ["Delhi", "", "120", "100"]],
      answers: { E2: { solution: "=$C2<$D2", expect: "TRUE" }, E3: { solution: "=$C3<$D3", expect: "FALSE" } } },
    { kind: "choice", prompt: "A rule `=$C$2<$D$2` applied to rows 2 to 100 colours every row or none. Why?", options: ["Both the row and column are locked, so every row tests row 2", "Conditional formatting cannot compare one cell with another cell", "The rule needs an IF around it"], answer: [0], why: "Lock the column, not the row: `=$C2<$D2`." },
  ],
  interview: [{ q: "How do you use colour in a report without misleading?", weak: "Green for good and red for bad everywhere.",
    strong: "Colour only the exceptions that need a decision, pair it with a symbol or word so it works without colour, keep one meaning per colour, and state the threshold on the sheet.",
    points: ["exceptions only", "not colour alone", "stated threshold"] }],
  apply: [["Healthcare", "Flag stock below the reorder level."], ["Banking", "Mark overdue accounts by days."], ["Education", "Mark attendance under 75 percent."]],
  cards: [["Which part do you lock to format a whole row?", "The column letter."], ["Why add a symbol as well as colour?", "Some readers cannot tell the colours apart."]],
  more: "Microsoft Support: Use formulas with conditional formatting.",
});
