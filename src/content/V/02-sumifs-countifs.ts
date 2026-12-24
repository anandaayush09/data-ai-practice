import { c, r } from '../schema';
const SALES = [["Region", "Status", "Amount", "", "Region", "Paid total", "Paid orders"], ["North", "paid", "500", "", "North"], ["South", "paid", "900", "", "South"], ["North", "cancelled", "700"], ["North", "paid", "300"], ["South", "refunded", "200"], ["South", "paid", "100"]];
export default c({
  title: "SUMIFS and COUNTIFS",
  depth: "working",
  understand: {
    what: "They total or count the rows that meet every condition: `SUMIFS(sum_range, range1, test1, range2, test2)`.",
    why: "A summary block that updates itself is the everyday report.",
    how: "The first argument of SUMIFS is what to add; then pairs of range and condition. Conditions can be text such as `\">=100\"` or joined to a cell: `\">=\"&E1`.",
    when: "Fixed summary layouts. For exploring, a pivot table is quicker.",
    alternatives: "Pivot tables, FILTER with SUM, SQL GROUP BY.",
    misleads: "Ranges of different lengths, or a status spelled two ways, drop rows without any error. Totals by condition do not show what fell into no bucket, so compare their sum with the grand total.",
    code: r`=SUMIFS($C$2:$C$100, $A$2:$A$100, E2, $B$2:$B$100, "paid")
=COUNTIFS($A$2:$A$100, E2, $B$2:$B$100, "paid")`,
  },
  practice: [
    { kind: "sheet", prompt: "For each region in E, total the **paid** amounts in F2 and F3 and count the paid orders in G2 and G3.", data: SALES,
      answers: { F2: { solution: '=SUMIFS($C$2:$C$7,$A$2:$A$7,E2,$B$2:$B$7,"paid")', expect: "800" }, F3: { solution: '=SUMIFS($C$2:$C$7,$A$2:$A$7,E3,$B$2:$B$7,"paid")', expect: "1000" }, G2: { solution: '=COUNTIFS($A$2:$A$7,E2,$B$2:$B$7,"paid")', expect: "2" }, G3: { solution: '=COUNTIFS($A$2:$A$7,E3,$B$2:$B$7,"paid")', expect: "2" } } },
  ],
  interview: [{ q: "Your SUMIFS summary does not add up to the raw total. How do you find out why?", weak: "I rewrite the formulas.",
    strong: "First the difference: is it smaller or larger? Then I count rows that match no bucket, for example blank or misspelled regions and statuses, and check that every range covers all rows. A control cell that subtracts the summary from the raw total, with the excluded statuses shown separately, keeps it visible.",
    points: ["unmatched rows", "range coverage", "control total"] }],
  apply: [["Banking", "Disbursals by branch and product."], ["Customer support", "Open tickets by priority and team."], ["Manufacturing", "Defects by line and shift."]],
  cards: [["Argument order of SUMIFS?", "Sum range first, then range and condition pairs."], ["How do you join an operator to a cell in a condition?", "\">=\"&A1."]],
  more: "Microsoft Support: SUMIFS; COUNTIFS.",
});
