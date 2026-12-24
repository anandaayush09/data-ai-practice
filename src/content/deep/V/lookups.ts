import { d, r } from '../../schema';
export default d({
  teach: "A lookup brings a value from another table by matching a key. It is the join of the spreadsheet, and the source of many silent errors.\n\n### XLOOKUP\n`=XLOOKUP(value, where_to_look, what_to_return, if_not_found)`. It matches exactly by default, can return a column on either side of the key, and has its own argument for the missing case, so you do not need to wrap it in IFERROR.\n\n### INDEX and MATCH\n`=INDEX(return_range, MATCH(value, lookup_range, 0))`. MATCH finds the position and INDEX returns what is there. The `0` asks for an exact match. It works in older versions, which matters when a file is shared.\n\n### Why VLOOKUP causes trouble\nIt counts columns by number, so inserting a column changes the answer. It only looks to the right. If the last argument is left out it matches approximately, and returns a neighbouring row for a key that does not exist.\n\n### Before you trust a lookup\nCheck the key is unique in the table you search, because only the first match is returned. Check both sides have the same type: the number 101 and the text \"101\" do not match. Trailing spaces also break matches.\n\nWhen two columns together identify a row, such as shop and month, build one key or use two tests inside FILTER rather than looking up on one of them.\n\n### Common mistakes\n- Forgetting to lock ranges with `$`, so they slide when copied.\n- Hiding all errors with a blank, which hides real gaps.\n- Returning 0 for a missing price, which then flows into totals.\n\nCount the unmatched rows and report them. A lookup that silently drops 3 percent of orders gives a confident, wrong total.",
  example: { kind: "sheet", data: [["SKU", "Price", "", "Order", "Qty"], ["A1", "250", "", "A2", "3"], ["A2", "400", "", "A9", "2"], ["A3", "150"]],
      code: r`B6: =XLOOKUP(D2,A2:A4,B2:B4,"missing")
B7: =XLOOKUP(D3,A2:A4,B2:B4,"missing")
B8: =INDEX(B2:B4,MATCH(D2,A2:A4,0))*E2`,
      output: "B6: 400\nB7: missing\nB8: 1200",
      steps: ["The first order finds its price.", "The second code is not in the list, and the formula says so.", "INDEX and MATCH give the same price, here multiplied by the quantity."] },
  practice: [
    { kind: "sheet", prompt: "In **B6**, return the city of the customer id typed in D2, or `unknown`.", data: [["ID", "City", "", "C3"], ["C1", "Pune", "", ""], ["C2", "Goa"], ["C3", "Delhi"]], answers: {"D3": {"solution": "=XLOOKUP(D1,A2:A4,B2:B4,\"unknown\")", "expect": "Delhi"}} },
    { kind: "sheet", prompt: "The name is in column A and the code in column B. In **E2**, return the **name** for the code in D2, a lookup to the left.", data: [["Name", "Code", "", "Find", "Name"], ["Desk", "P10", "", "P30"], ["Chair", "P20"], ["Lamp", "P30"]], answers: {"E2": {"solution": "=INDEX(A2:A4,MATCH(D2,B2:B4,0))", "expect": "Lamp"}} },
    { kind: "choice", prompt: "A lookup of order ids returns \"missing\" for every row, yet the ids are visibly present in both tables. What is the most likely cause?",
      options: ["One side stores the ids as text and the other as numbers", "The lookup range is sorted from the highest id to the lowest", "XLOOKUP cannot search a column that contains numbers", "The return column is to the left of the column searched"],
      answer: [0], why: "Exact matching needs the same type on both sides. Convert one side, ideally at the source." },
  ],
  held: { kind: "sheet", prompt: "In **B5**, total the value of the two order lines: quantity times the price looked up for each SKU.", data: [["SKU", "Price", "", "SKU", "Qty"], ["K1", "20", "", "K2", "4"], ["K2", "35", "", "K1", "5"], ["K3", "50"]], answers: {"B5": {"solution": "=E2*XLOOKUP(D2,A2:A4,B2:B4)+E3*XLOOKUP(D3,A2:A4,B2:B4)", "expect": "240"}} },
  interview: [
    { q: "How do you make sure a lookup has not silently lost data?",
      weak: "I check there are no error cells.",
      strong: "I count the unmatched keys and show the number, check the searched key is unique, compare the row count and total before and after, and look at a few misses to find the cause such as spaces or types.",
      points: ["count misses", "unique key", "reconcile totals"],
      followups: [["The key is duplicated in the lookup table. What happens?", "Only the first match is returned, with no warning, so I fix the table or decide which row is correct."], ["Half the misses are spaces. What do you do?", "Trim at the source or in Power Query, not inside every formula."], ["When would you stop using lookups?", "When tables are large or refreshed often; a Power Query merge or a data model is clearer and checkable."]] },
    { q: "What is the risk of approximate match?",
      weak: "It is slightly slower.",
      strong: "It returns the nearest lower key from a sorted list, so a missing key gets another row’s value. I use it only for bands, such as tax slabs, with a sorted table.",
      points: ["wrong row without error", "only for bands"] },
  ],
  checked: {"source": "Microsoft Support: XLOOKUP function", "url": "https://support.microsoft.com/en-us/office/xlookup-function-b7fd680e-6d10-43e6-84f9-88eae8bf5929", "date": "24 December 2026"},
});
