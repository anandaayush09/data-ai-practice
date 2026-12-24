import { c, r } from '../schema';
export default c({
  title: "Power Query import and cleaning",
  depth: "working",
  understand: {
    what: "Power Query records each cleaning step (load, set types, trim, fix case, remove duplicates, filter) and replays them on refresh.",
    why: "Next month's file gets the same treatment with one click, and anyone can read what was done.",
    how: "Data, then Get Data. In the editor set column types first, then Transform > Format > Trim and Capitalize Each Word, then Remove Duplicates, then filter. Each action appears under Applied Steps.",
    when: "Any recurring file. Also in Power BI, which uses the same editor.",
    alternatives: "Manual edits (not repeatable), formulas in helper columns, pandas.",
    misleads: "Removing duplicates on one column can drop real rows; choose the columns that make a row unique. A wrong type turns values into errors or nulls that later vanish from totals. Trim before removing duplicates, or near-copies survive.",
    code: r`= Table.TransformColumns(Source, {{"region", each Text.Proper(Text.Trim(_)), type text}})
= Table.Distinct(Cleaned)
= Table.SelectRows(Deduped, each [status] = "paid")`,
  },
  practice: [
    { kind: "file", prompt: "Load **sales.csv** with Power Query. Trim and title-case `region`, remove fully duplicated rows, then look at paid orders only.", files: ["sales.csv"],
      checks: [
        { ask: "Rows left after removing duplicates", expect: "300", sql: "SELECT COUNT(*) FROM (SELECT DISTINCT * FROM sales) x", pandas: "len(pd.read_csv('sales.csv').drop_duplicates())" },
        { ask: "Total paid amount", expect: "317550", sql: "SELECT SUM(amount::numeric) FROM (SELECT DISTINCT * FROM sales) x WHERE status = 'paid'", pandas: "s = pd.read_csv('sales.csv').drop_duplicates()\ns[s.status == 'paid'].amount.sum()" },
        { ask: "Paid total for North", expect: "64560", sql: "SELECT SUM(amount::numeric) FROM (SELECT DISTINCT * FROM sales) x WHERE status = 'paid' AND INITCAP(TRIM(region)) = 'North'", pandas: "s = pd.read_csv('sales.csv').drop_duplicates()\ns[(s.status == 'paid') & (s.region.str.strip().str.title() == 'North')].amount.sum()" },
      ] },
  ],
  interview: [{ q: "How would you make a monthly manual cleanup repeatable?", weak: "Record a macro.",
    strong: "Put it in Power Query: point it at the file or folder, set types, standardise text, remove duplicates on the real key, filter, and load. Then add checks: row counts before and after, totals against the source, and a list of rows that failed type conversion.",
    points: ["recorded steps", "types and keys", "reconcile counts and totals"] }],
  apply: [["Logistics", "Combine daily shipment exports from a folder."], ["HR", "Standardise applicant files from different job boards."], ["E-commerce", "Clean marketplace settlement reports."]],
  cards: [["Where do you see the recorded steps?", "Applied Steps."], ["Why trim before removing duplicates?", "Extra spaces make copies look different."]],
  more: "Microsoft Learn: Power Query documentation.",
});
