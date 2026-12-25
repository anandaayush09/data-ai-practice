import { c, r } from '../schema';
export default c({
  title: "Lookups with XLOOKUP and INDEX/MATCH",
  depth: "working",
  understand: {
    what: "A lookup finds a key in one column and returns the value beside it. `XLOOKUP(key, keys, values, if_missing)` does this directly; `INDEX(values, MATCH(key, keys, 0))` does the same in two steps.",
    why: "Most reports join two lists: orders to prices, employees to departments, ids to names.",
    how: "Give an exact match, lock the lookup ranges with `$` before filling down, and say what to show when the key is missing.",
    when: "A few columns from another table. For whole-table joins, use Power Query merge instead.",
    alternatives: "VLOOKUP (breaks when columns move and defaults to approximate match), Power Query merge, data model relationships.",
    misleads: "A lookup returns the first match only. Duplicate keys give a believable wrong answer with no error. Trailing spaces and numbers stored as text look like missing keys.",
    code: r`=XLOOKUP(A2, $D$2:$D$100, $E$2:$E$100, "not found")
=INDEX($E$2:$E$100, MATCH(A2, $D$2:$D$100, 0))`,
  },
  practice: [
    { kind: "sheet", prompt: "Columns A and B hold products and prices. In **E2** return the price of the product named in D2, showing `not found` if it is missing. Do the same in **E3** for D3.",
      data: [["Product", "Price", "", "Wanted", "Price"], ["Notebook", "80", "", "Tote"], ["Backpack", "1200", "", "Chair"], ["Tote", "400"], ["Mug", "250"]],
      answers: { E2: { solution: '=XLOOKUP(D2,$A$2:$A$5,$B$2:$B$5,"not found")', expect: "400" }, E3: { solution: '=XLOOKUP(D3,$A$2:$A$5,$B$2:$B$5,"not found")', expect: "not found" } } },
    { kind: "choice", prompt: "`=VLOOKUP(A2, D:F, 3)` returns a price for a product that is not in the list. Why?", options: ["The last argument is missing, so the match is approximate", "VLOOKUP cannot search column D, since it only ever looks in column A", "The column number should be 2", "Full-column references are not allowed"], answer: [0],
      why: "With the fourth argument left out, VLOOKUP assumes sorted data and returns the nearest smaller key. Pass `FALSE`, or use XLOOKUP, which is exact by default." },
  ],
  interview: [{ q: "Why prefer XLOOKUP or INDEX/MATCH over VLOOKUP?", weak: "XLOOKUP is newer.",
    strong: "They match exactly by default or on request, they can return a column to the left, and inserting a column does not silently change the result. XLOOKUP also has a built-in value for missing keys. Before any lookup I check the key is unique in the lookup table, because all of them return only the first match.",
    points: ["exact match", "not tied to a column number", "duplicate keys"] }],
  apply: [["HR", "Pull each employee's department from the master list."], ["Logistics", "Attach the freight rate for each pin code."], ["Education", "Turn student ids into names on a marks sheet."]],
  cards: [["What does XLOOKUP return for duplicate keys?", "The first match, without warning."], ["What does the 0 in MATCH mean?", "Exact match."]],
  more: "Microsoft Support: XLOOKUP function; INDEX and MATCH.",
});
