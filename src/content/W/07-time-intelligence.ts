import { c, r } from '../schema';
const MONTHS = "CREATE TABLE monthly(month date, sales numeric); INSERT INTO monthly VALUES ('2026-01-01',100),('2026-02-01',120),('2026-03-01',90),('2026-04-01',135);";
export default c({
  title: "Time intelligence",
  depth: "working",
  understand: {
    what: "DAX functions that shift or extend the date filter: month to date, year to date, the same period last year.",
    why: "Almost every business question is a comparison over time.",
    how: "Make a date table with every day, mark it as the date table, relate it to the fact, then use `TOTALYTD`, `DATEADD` or `SAMEPERIODLASTYEAR`.",
    when: "Growth, running totals and period comparisons.",
    alternatives: "SQL window functions such as LAG and SUM OVER.",
    misleads: "Comparing a half-finished month with a full one looks like a collapse. A missing date breaks the shift. A financial year starting in April needs its year end set.",
    code: r`Sales LY = CALCULATE([Sales], SAMEPERIODLASTYEAR('Date'[Date]))
Sales YTD = TOTALYTD([Sales], 'Date'[Date], "31-03")`,
  },
  practice: [
    { kind: "sql", prompt: "The SQL behind a month-on-month card: return `month, sales, change` where change is this month minus the previous one.", setup: MONTHS, ordered: true,
      starter: "SELECT month, sales, 0 AS change FROM monthly ORDER BY month", solution: "SELECT month, sales, sales - LAG(sales) OVER (ORDER BY month) AS change FROM monthly ORDER BY month" },
    { kind: "sql", prompt: "Return `month, ytd`: the running total of sales from January.", setup: MONTHS, ordered: true,
      starter: "SELECT month, sales AS ytd FROM monthly ORDER BY month", solution: "SELECT month, SUM(sales) OVER (ORDER BY month) AS ytd FROM monthly ORDER BY month" },
  ],
  interview: [{ q: "This month shows sales down 60 percent on last month. What do you check first?", weak: "Ask the sales team why.",
    strong: "Whether the month is complete and the data has loaded. I compare the same number of days in both periods, check the last refresh, and only then look for a real cause.",
    points: ["partial period", "like-for-like days", "refresh"] }],
  apply: [["Banking", "Year-to-date disbursals against last year."], ["Travel", "Bookings against the same season."], ["Manufacturing", "Quarter-to-date output."]],
  cards: [["What must a date table contain?", "Every date in the range, without gaps."], ["How do you compare a partial month fairly?", "Against the same days of the earlier period."]],
  more: "Microsoft Learn: Time intelligence functions (DAX).",
});
