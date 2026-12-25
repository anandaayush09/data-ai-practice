import { d, r } from '../../schema';
export default d({
  teach: "In current Excel one formula can return many cells. The results **spill** into the neighbours and resize when the data changes.\n\n### The main functions\n- `FILTER(array, test, if_empty)` returns the rows that pass.\n- `UNIQUE(range)` returns each distinct value once.\n- `SORT(array, column, order)` and `SORTBY` order results.\n- `SEQUENCE(n)` makes a list of numbers.\n\nThey nest: `SORT(UNIQUE(FILTER(B2:B100, C2:C100=\"paid\")))` is the list of paying cities in order.\n\n### Using a spill\n`E2#` refers to the whole spilled result starting at E2, however long it becomes. Point charts, lists and later formulas at it. Any function can consume an array directly, such as `SUM(FILTER(…))`.\n\n### Errors you will meet\n`#SPILL!` means something is in the way: clear the cells below. Spills do not work inside an Excel table, so put them beside it. `#CALC!` from FILTER means nothing passed and no `if_empty` was given.\n\n### Combining conditions\nInside FILTER, multiply tests for **and** and add them for **or**: `(A2:A9=\"Pune\")*(C2:C9>100)`.\n\nA spilled list changes length, so leave room below it and do not put totals directly underneath. Put totals above, or beside the block, where growth cannot reach them.\n\n### Common mistakes\n- Typing over part of a spilled range.\n- Leaving `if_empty` out of a report that will sometimes have no rows.\n- Referring to `E2:E10` when the list may grow past it.\n- Sending the file to someone on an old version, who sees errors.\n\nKeep one clear input area and let each result come from one formula. That is easier to check than a column of copies.",
  example: { kind: "sheet", data: [["City", "Sales"], ["Pune", "300"], ["Goa", "120"], ["Pune", "200"], ["Delhi", "500"]],
      code: r`B7: =SUM(FILTER(B2:B5,A2:A5="Pune"))
B8: =SUM(FILTER(B2:B5,(A2:A5="Pune")+(A2:A5="Goa")))
B9: =ROWS(UNIQUE(A2:A5))`,
      output: "B7: 500\nB8: 620\nB9: 3",
      steps: ["FILTER keeps the Pune rows and SUM adds them.", "Adding the two tests means either city.", "UNIQUE lists each city once and ROWS counts them."] },
  practice: [
    { kind: "sheet", prompt: "In **D2**, return how many different products are listed.", data: [["Product", "", "", "Count"], ["pen"], ["book"], ["pen"], ["bag"], ["book"]], answers: {"D2": {"solution": "=ROWS(UNIQUE(A2:A6))", "expect": "3"}} },
    { kind: "sheet", prompt: "In **E2**, total the amounts that are `paid` **and** above 100, using FILTER.", data: [["Amount", "Status", "", "", "Total"], ["90", "paid"], ["150", "paid"], ["400", "open"], ["300", "paid"]], answers: {"E2": {"solution": "=SUM(FILTER(A2:A5,(B2:B5=\"paid\")*(A2:A5>100)))", "expect": "450"}} },
    { kind: "choice", prompt: "A dashboard cell holds `=FILTER(orders, region=B1)`. One morning it shows `#SPILL!` although the data is fine. What happened?",
      options: ["Something was typed into a cell that the result needs to grow into", "No row in the table matched the region chosen in cell B1 that morning", "The source table has more rows than a formula can return", "FILTER stops working when the workbook is opened again"],
      answer: [0], why: "A longer result needs more cells. Anything in the way blocks the whole spill. No match gives #CALC! instead." },
  ],
  held: { kind: "sheet", prompt: "In **D2**, return the second highest sale using SORT and INDEX.", data: [["Sales", "", "", "Second"], ["40"], ["90"], ["10"], ["70"]], answers: {"D2": {"solution": "=INDEX(SORT(A2:A5,1,-1),2)", "expect": "70"}} },
  interview: [
    { q: "How do you build a list that updates itself?",
      weak: "Copy and paste, then remove duplicates.",
      strong: "A spilled formula such as SORT of UNIQUE over an Excel table, referred to elsewhere with the # operator, so new rows appear with no manual step.",
      points: ["spill formula", "table source", "# reference"],
      followups: [["What if it should feed a drop-down?", "Point the data validation list at the spill reference."], ["A user on an old version opens it?", "The functions do not calculate there, so I agree the version or use a pivot or Power Query."], ["It is slow on 200,000 rows.", "Move the work to Power Query or a model and keep formulas for the final layer."]] },
    { q: "How do you express OR inside FILTER?",
      weak: "Use the OR function.",
      strong: "Add the boolean arrays; OR would collapse the whole array into one value. Multiply them for AND.",
      points: ["add for or", "multiply for and"] },
  ],
  checked: {"source": "Microsoft Support: Dynamic array formulas and spilled array behaviour", "url": "https://support.microsoft.com/en-us/office/dynamic-array-formulas-and-spilled-array-behavior-205c6b06-03ba-4151-89a1-87a7eb36e531", "date": "24 December 2026"},
});
