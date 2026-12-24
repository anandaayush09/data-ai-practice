import { c, r } from '../schema';
export default c({
  title: "Control totals",
  depth: "working",
  understand: {
    what: "A control total is an independent figure your result must match: source row count, source sum, or parts adding back to the whole.",
    why: "It is how you check a number a second way before someone acts on it.",
    how: "Record counts and sums at the source, recompute after each transformation, and explain every gap (excluded statuses, duplicates) with its own amount.",
    when: "Every recurring report, and every join or filter.",
    alternatives: "A second tool (SQL against Excel), or a sample traced row by row.",
    misleads: "Two figures can match because both use the same wrong filter. A check that uses your own formula is not independent.",
    code: r`difference = source_total - (reported_total + cancelled + refunded + duplicates)`,
  },
  practice: [
    { kind: "sheet", prompt: "Raw amounts are in B with a status in C. Put the raw total in E2, the paid total in E3, the not-paid total in E4, and in E5 the unexplained difference (should be 0).",
      data: [["Id", "Amount", "Status", "", "Value"], ["1", "400", "paid"], ["2", "150", "cancelled"], ["3", "600", "paid"], ["4", "50", "refunded"]],
      answers: { E2: { solution: "=SUM(B2:B5)", expect: "1200" }, E3: { solution: '=SUMIFS(B2:B5,C2:C5,"paid")', expect: "1000" }, E4: { solution: '=SUMIFS(B2:B5,C2:C5,"<>paid")', expect: "200" }, E5: { solution: "=E2-E3-E4", expect: "0" } } },
    { kind: "case", prompt: "Your report says March revenue is 4.2 lakh. Finance says 3.9 lakh. Work through it.", steps: [
      { ask: "What do you ask first?", model: "How each number is defined: which date (order, payment or invoice), gross or net of refunds and tax, and which entities." },
      { ask: "How do you locate the gap?", model: "Reconcile at order level: orders only in one side, and matched orders whose amounts differ. Total each bucket." },
      { ask: "What do you send back?", model: "A short bridge from 4.2 to 3.9 listing each cause with its amount, which definition you recommend, and what decision changes." },
    ] },
  ],
  interview: [{ q: "How do you know your number is right?", weak: "I double-check the formulas.",
    strong: "I match it to something computed independently: row counts and sums at the source, parts adding to the whole, or the same figure from another tool. Where it differs I list each reason with its amount before I share it.",
    points: ["independent figure", "reconciliation bridge", "before sharing"] }],
  apply: [["Banking", "Ledger total against the report total."], ["Logistics", "Parcels dispatched against delivered plus in transit plus returned."], ["Education", "Enrolled students against the sum of class lists."]],
  cards: [["What makes a check independent?", "It does not reuse the logic being checked."], ["What is a reconciliation bridge?", "A list of amounts that explains the gap between two figures."]],
  more: "Your Data Analyst guide's rule: check it a second way, then say what decision it changes.",
});
