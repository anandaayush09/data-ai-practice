import { d, r } from '../../schema';
export default d({
  teach: "Conditional formatting changes how a cell looks when a rule is true. It should point the eye to what needs action, and nothing else.\n\n### Formula rules\nChoose \"use a formula\", and write it **as if for the first cell of the selection**. Excel shifts the relative parts for every other cell.\n\n- `=$C2<$D2` colours a row when actual is below target. The column is locked, the row moves.\n- `=$C$2<$D$2` tests the same two cells for every row.\n- `=C2>$G$1` compares each cell with one limit.\n\nTo check a rule, put the formula in a spare column and copy it down. It should read TRUE exactly where you expect colour.\n\n### Built-in rules\nHighlighting, top and bottom, data bars and colour scales are quick. A colour scale over a column with one outlier makes everything else look the same.\n\n### Order and upkeep\nRules apply in order, and \"stop if true\" matters. Copying and pasting splits them into many fragments, so review them in the manager now and then.\n\n### Colour with care\nUse one accent for the exception. Red and green alone fail for many colour-blind readers, so add a symbol or a label. State the rule next to the table.\n\n### Common mistakes\n- Locking both row and column by accident.\n- Starting the formula from a different row than the selection.\n- Colouring every cell, so nothing stands out.\n- Using colour as the only record of a status, which cannot be filtered or counted.\n\nA status that matters should be a column with a value, and the colour should follow it.",
  example: { kind: "sheet", data: [["Team", "Actual", "Target"], ["A", "90", "100"], ["B", "120", "100"], ["C", "70", "80"]],
      code: r`B6: =IF($B2<$C2,"flag","ok")
B7: =IF($B3<$C3,"flag","ok")
B8: =IF($B$2<$C$2,"flag","ok")
B9: =SUMPRODUCT((B2:B4<C2:C4)*1)`,
      output: "B6: flag\nB7: ok\nB8: flag\nB9: 2",
      steps: ["The first two show how the rule reads for rows 2 and 3: the row number has moved.", "Row 3 is above target, so it is not flagged.", "With both references locked, every row would repeat the answer for row 2.", "A count of the same condition checks how many cells should be coloured."] },
  practice: [
    { kind: "sheet", prompt: "In **D2**, write the rule for row 2: TRUE when stock is below the reorder level.", data: [["Item", "Stock", "Reorder", "Rule"], ["bolt", "40", "50"]], answers: {"D2": {"solution": "=B2<C2", "expect": "TRUE"}} },
    { kind: "sheet", prompt: "In **D2**, write the rule for row 2: TRUE when the order is over 7 days old **and** still `open`. Age is in B and status in C.", data: [["Order", "Age", "Status", "Rule"], ["9", "10", "open"]], answers: {"D2": {"solution": "=AND(B2>7,C2=\"open\")", "expect": "TRUE"}} },
    { kind: "choice", prompt: "A rule `=$C2<$D2` is applied to the selection A5:D20. Which rows get coloured?",
      options: ["Each row is coloured from the test three rows above it", "The rows where C is below D, exactly as intended", "Only row 2, since the formula names that row", "No rows, because the formula is outside the selection"],
      answer: [0], why: "The formula is read for the first selected cell, row 5, so it tests row 2 there and stays three rows out. It should be written with row 5." },
  ],
  held: { kind: "sheet", prompt: "In **D2**, write the rule that is TRUE when the value in B2 is more than 20 percent above the average of B2:B5. The same formula must still work when copied down.", data: [["Day", "Calls", "", "Rule"], ["Mon", "200"], ["Tue", "100"], ["Wed", "100"], ["Thu", "100"]], answers: {"D2": {"solution": "=B2>AVERAGE($B$2:$B$5)*1.2", "expect": "TRUE"}} },
  interview: [
    { q: "How do you debug a formatting rule that colours the wrong rows?",
      weak: "Delete it and try again.",
      strong: "Check which cell is first in the applied range, put the formula in a helper column written for that cell, copy it down, and fix the $ signs until TRUE appears where expected.",
      points: ["first cell of range", "helper column", "mixed references"],
      followups: [["What does $C2 lock?", "The column only, so the whole row tests column C of its own row."], ["The sheet has hundreds of rules. Why?", "Copying and pasting fragments ranges; I clear and reapply one rule over the full range or a table."], ["Should a dashboard rely on colour?", "No: add labels or icons and keep the status as data."]] },
    { q: "When is a colour scale misleading?",
      weak: "Never, it is just visual.",
      strong: "With outliers or mixed units, or when the middle colour suggests good or bad without a reference. I set the midpoint to a target.",
      points: ["outliers", "reference point"] },
  ],
  checked: {"source": "Microsoft Support: Use conditional formatting to highlight information", "url": "https://support.microsoft.com/en-us/office/use-conditional-formatting-to-highlight-information-in-excel-fed60dfa-1d3f-4e13-9ecb-f1951ff89d7f", "date": "24 December 2026"},
});
