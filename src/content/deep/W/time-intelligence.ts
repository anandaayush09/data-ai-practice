import { d, r } from '../../schema';
export default d({
  teach: "Comparisons over time are the most requested measures and the easiest to get wrong.\n\n### The date table\nTime functions need a date table with **every** day in the range, marked as a date table and related to the fact. Gaps in the fact are fine; gaps in the calendar are not. Add month, quarter and financial year columns there.\n\n### Common measures\n- To date: `TOTALYTD([Sales], 'Date'[Date])`, with a year end argument for an April to March year.\n- Same period last year: `CALCULATE([Sales], SAMEPERIODLASTYEAR('Date'[Date]))`.\n- Previous month: `DATEADD('Date'[Date], -1, MONTH)`.\n- Rolling: `DATESINPERIOD` back from the last date in view.\n\n### Compare like with like\nThe current month is incomplete. Comparing ten days with a full month shows a false fall. Either compare the same number of days or show only complete periods, and say which.\n\n### Calendar effects\nMonths differ in length and working days. Festivals move. Say when this explains a change.\n\n### Missing periods\nA month with no sales may be absent rather than zero, so \"previous row\" is not \"previous month\". A calendar join prevents this.\n\n### Time zones\nDecide whose midnight ends a day, especially for data stored in UTC.\n\nA measure for the latest month with data is often more useful than one tied to today, because data arrives late. Show that date on the page so that readers know which period they are looking at. Check one month by hand against the source.\n\n### Common mistakes\n- Using an automatic date hierarchy and finding it cannot handle a financial year.\n- Sorting month names alphabetically.\n- Year to date that runs into future months as a flat line.",
  example: { kind: "sql", setup: r`CREATE TABLE sales (id int, month int, region text, product text, amount int, cost int);
INSERT INTO sales VALUES
(1,1,'North','pen',100,60),(2,1,'South','bag',400,300),(3,2,'North','bag',500,350),
(4,2,'South','pen',200,100),(5,3,'North','pen',300,150),(6,3,'South','bag',100,90);`,
      code: r`WITH m AS (SELECT month, sum(amount) AS sales FROM sales GROUP BY month)
SELECT month, sales,
       sales - lag(sales) OVER (ORDER BY month) AS change,
       sum(sales) OVER (ORDER BY month) AS ytd
FROM m
ORDER BY month`,
      dax: r`Sales YTD = TOTALYTD([Sales], 'Date'[Date])
Prev month = CALCULATE([Sales], DATEADD('Date'[Date], -1, MONTH))`,
      output: "month | sales | change | ytd\n1 | 500 | NULL | 500\n2 | 700 | 200 | 1200\n3 | 400 | -300 | 1600",
      steps: ["Sales are totalled per month first.", "LAG looks at the previous row for the change.", "A running sum gives the year to date.", "This is safe only because no month is missing."] },
  practice: [
    { kind: "choice", prompt: "On 10 March a card shows March sales 65% below February. What should you check first?",
      options: ["Whether 10 days of March are being compared with all of February", "Whether February had fewer products listed than March does now", "Whether the March figure has been rounded more than February’s", "Whether the report was opened in a different time zone today"],
      answer: [0], why: "Incomplete periods are the usual reason." },
    { kind: "sql", prompt: "Return `month, sales, prev` using a calendar so that a month with no sales shows 0 and `prev` is the true previous month. Months are 1 to 3.", setup: r`CREATE TABLE s (month int, amount int);
INSERT INTO s VALUES (1,100),(3,300);`, ordered: true,
      starter: r`SELECT month, amount AS sales, lag(amount) OVER (ORDER BY month) AS prev FROM s`,
      solution: r`WITH c AS (SELECT g AS month FROM generate_series(1,3) AS g),
     m AS (SELECT c.month, coalesce(sum(s.amount), 0) AS sales FROM c LEFT JOIN s USING (month) GROUP BY c.month)
SELECT month, sales, lag(sales) OVER (ORDER BY month) AS prev FROM m ORDER BY month` },
    { kind: "sql", prompt: "This year to date should restart each year. Return `year, month, ytd` in order.", setup: r`CREATE TABLE s (year int, month int, amount int);
INSERT INTO s VALUES (2025,11,10),(2025,12,20),(2026,1,30),(2026,2,40);`, ordered: true, bug: true,
      starter: r`SELECT year, month, sum(amount) OVER (ORDER BY year, month) AS ytd FROM s ORDER BY year, month`,
      solution: r`SELECT year, month, sum(amount) OVER (PARTITION BY year ORDER BY month) AS ytd FROM s ORDER BY year, month` },
  ],
  held: { kind: "sql", prompt: "With an April to March financial year, return `fy, total` where `fy` is the year in which the financial year **starts**, ordered by `fy`.", setup: r`CREATE TABLE s (day date, amount int);
INSERT INTO s VALUES ('2025-03-31',10),('2025-04-01',20),('2026-03-31',30),('2026-04-01',40);`, ordered: true,
      starter: r`SELECT extract(year FROM day)::int AS fy, sum(amount) AS total FROM s GROUP BY 1 ORDER BY 1`,
      solution: r`SELECT extract(year FROM day - interval '3 months')::int AS fy, sum(amount) AS total
FROM s GROUP BY 1 ORDER BY 1` },
  interview: [
    { q: "This month shows sales down 60 percent on last month. What do you check first?",
      weak: "I report the fall.",
      strong: "Whether the month is complete, whether data has finished loading, then working days and definition changes. I compare the same number of days before drawing a conclusion.",
      points: ["partial period", "data freshness", "like for like"],
      followups: [["How do you build the same-days comparison?", "Filter last month to dates up to the same day number, using the latest date with data."], ["Why is a date table needed?", "Time functions shift and expand dates and need a complete calendar."], ["The business uses April to March.", "Financial year columns in the date table and the year end argument in the to-date function."]] },
    { q: "Month on month or year on year?",
      weak: "Whichever looks better.",
      strong: "Year on year for seasonal businesses, month on month for recent momentum; often both, stated clearly.",
      points: ["seasonality", "purpose"] },
  ],
  checked: {"source": "Microsoft Learn: DAX time intelligence functions", "url": "https://learn.microsoft.com/en-us/dax/time-intelligence-functions-dax", "date": "24 December 2026"},
});
