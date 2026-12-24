import { c, r } from '../schema';
const D = [["Rep", "City", "Sales", "", "Question", "Answer"], ["Asha", "Pune", "50", "", "Total for Pune"], ["Bilal", "Delhi", "70", "", "How many cities"], ["Chitra", "Pune", "20", "", "Best sale"], ["Dev", "Mumbai", "90"], ["Esha", "Delhi", "40"]];
export default c({
  title: "Dynamic arrays",
  depth: "working",
  understand: {
    what: "One formula returns many cells that spill downwards: `FILTER`, `SORT`, `UNIQUE`, and `LET` to name a step.",
    why: "They replace copy-down formulas and helper columns, and they grow with the data.",
    how: "Write the formula in the top cell and leave space below. Refer to the whole spill with `#`, as in `F2#`.",
    when: "Live lists such as open items or top performers.",
    alternatives: "Pivot tables, Power Query, older array formulas.",
    misleads: "`#SPILL!` means something is in the way. A FILTER with no matches errors unless you give the third argument. A spilled list can silently change length, breaking a fixed-size chart or total beside it.",
    code: r`=SORT(UNIQUE(B2:B100))
=FILTER(A2:C100, B2:B100="Pune", "none")
=LET(x, FILTER(C2:C100, B2:B100="Pune"), SUM(x))`,
  },
  practice: [
    { kind: "sheet", prompt: "Fill F2 with the total sales for Pune using FILTER, F3 with the number of different cities, and F4 with the highest sale using SORT or MAX.", data: D,
      answers: { F2: { solution: '=SUM(FILTER(C2:C6,B2:B6="Pune"))', expect: "70" }, F3: { solution: "=COUNTA(UNIQUE(B2:B6))", expect: "3" }, F4: { solution: "=INDEX(SORT(C2:C6,1,-1),1)", expect: "90" } } },
  ],
  interview: [{ q: "What are dynamic arrays good for, and what can go wrong?", weak: "They make formulas shorter.",
    strong: "One formula produces a whole list that resizes with the data, so filtered and de-duplicated views need no copying. The risks are a blocked spill, an empty result without a fallback, colleagues on an older Excel, and anything beside the spill assuming a fixed length.",
    points: ["spill and resize", "empty result", "compatibility"] }],
  apply: [["Legal", "A live list of contracts expiring this month."], ["Recruiting", "Unique roles with open candidates."], ["Travel", "Bookings still unpaid, sorted by date."]],
  cards: [["What does F2# refer to?", "The whole range spilled from F2."], ["What causes #SPILL!?", "Something occupies a cell the result needs."]],
  more: "Microsoft Support: Dynamic array formulas and spilled array behavior.",
});
