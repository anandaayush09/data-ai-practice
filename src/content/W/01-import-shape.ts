import { c, r } from '../schema';
export default c({
  title: "Importing and shaping data",
  depth: "working",
  understand: {
    what: "Get data loads files or database tables; Power Query shapes them before they reach the model.",
    why: "Every later measure inherits whatever you let in: wrong types, duplicates and two spellings of one region.",
    how: "Connect, set types, standardise text, remove duplicates on the real key, keep only needed columns, and name each query clearly. Unpivot month columns into rows.",
    when: "At the start of every report, and whenever a source changes shape.",
    alternatives: "Shape in SQL at the source, which is better when the data is large or reused.",
    misleads: "A column read as text sums to nothing, and a locale can swap day and month silently. Rows that fail conversion become errors that are easy to drop without noticing.",
    code: r`= Table.UnpivotOtherColumns(Source, {"region"}, "month", "target")`,
  },
  practice: [
    { kind: "file", prompt: "Load **sales.csv** into Power BI Desktop, clean `region` (trim, capitalise each word), remove fully duplicated rows, and build cards for these figures.", files: ["sales.csv"],
      checks: [
        { ask: "Number of paid orders", expect: "229", sql: "SELECT COUNT(*) FROM (SELECT DISTINCT * FROM sales) s WHERE status = 'paid'", pandas: "s = pd.read_csv('sales.csv').drop_duplicates()\nlen(s[s.status == 'paid'])" },
        { ask: "Paid orders with a blank amount", expect: "8", sql: "SELECT COUNT(*) FROM (SELECT DISTINCT * FROM sales) s WHERE status = 'paid' AND amount IS NULL", pandas: "s = pd.read_csv('sales.csv').drop_duplicates()\nint(s[s.status == 'paid'].amount.isna().sum())" },
      ] },
  ],
  interview: [{ q: "A source sends one column per month. Why reshape it, and how?", weak: "Power BI can chart the columns as they are.",
    strong: "Visuals and time filters need one date column and one value column. I unpivot the month columns in Power Query, choosing 'unpivot other columns' so next month's column is picked up automatically, then set the types and check the total is unchanged.",
    points: ["one row per observation", "unpivot other columns", "total unchanged"] }],
  apply: [["HR", "Turn a month-by-month headcount sheet into rows."], ["Manufacturing", "Combine one export per plant."], ["Education", "Reshape a marks sheet with a column per test."]],
  cards: [["Why set types early?", "Sums, sorting and date logic depend on them."], ["Which unpivot survives new columns?", "Unpivot other columns."]],
  more: "Microsoft Learn: Power Query in Power BI Desktop.",
});
