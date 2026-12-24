import { d, r } from '../../schema';
export default d({
  teach: "DAX gives two places to write a formula. Choosing the wrong one gives wrong totals or a heavy model.\n\n### Calculated column\nComputed **row by row** when the data is refreshed, then stored. It uses the values of the current row. Use it for something you will group, filter or slice by, such as an age band.\n\n### Measure\nComputed **when a visual asks**, over whatever rows the filters leave. Nothing is stored. Use it for totals, averages, ratios and anything that must respond to slicers.\n\n### The ratio trap\nMargin percentage as a column, then averaged, gives every row the same weight. A measure divides the **sum** of margin by the **sum** of sales for the rows in view, so it is right at every level: per product, per region and in the grand total.\n\n### DIVIDE\n`DIVIDE(a, b)` returns blank when `b` is zero, with no error.\n\n### Iterators\n`SUMX(table, expression)` evaluates the expression for each row and adds the results. Use it when the row calculation must happen before the sum, such as quantity times price.\n\n### Totals are not sums of rows\nA measure in a total row is evaluated again with the wider filter. For a distinct count or a ratio it will not equal the sum of the lines, and that is correct.\n\n### Common mistakes\n- A column for something that should respond to slicers.\n- `SUM` of a percentage.\n- Wrapping every measure in `IF(… = BLANK(), 0, …)`, which fills visuals with meaningless zeros.\n- Referring to a column without saying how to aggregate it.",
  example: { kind: "sql", setup: r`CREATE TABLE sales (amount int, cost int);
INSERT INTO sales VALUES (1000,900),(100,40),(100,50);`,
      code: r`SELECT round(avg(100.0 * (amount - cost) / amount), 1) AS average_of_rows,
       round(100.0 * sum(amount - cost) / sum(amount), 1) AS ratio_of_sums
FROM sales`,
      dax: r`Margin % = DIVIDE(SUM(sales[amount]) - SUM(sales[cost]), SUM(sales[amount]))`,
      output: "average_of_rows | ratio_of_sums\n40 | 17.5",
      steps: ["The first works out a percentage on each row and averages them, like averaging a calculated column.", "The second divides total margin by total sales, like a measure.", "They differ because large and small rows were weighted equally in the first."] },
  practice: [
    { kind: "choice", prompt: "Which should be a calculated column?",
      options: ["A price band used as a slicer on the report", "Total sales for the months selected on screen", "The share of sales held by the chosen region", "The average order value shown on a card"],
      answer: [0], why: "You slice by it, so it must exist on each row." },
    { kind: "sql", prompt: "Return `region, margin_pct`: total margin over total sales per region, rounded to 1 decimal.", setup: r`CREATE TABLE sales (id int, month int, region text, product text, amount int, cost int);
INSERT INTO sales VALUES
(1,1,'North','pen',100,60),(2,1,'South','bag',400,300),(3,2,'North','bag',500,350),
(4,2,'South','pen',200,100),(5,3,'North','pen',300,150),(6,3,'South','bag',100,90);`, bug: true,
      starter: r`SELECT region, round(avg(100.0 * (amount - cost) / amount), 1) AS margin_pct FROM sales GROUP BY region`,
      solution: r`SELECT region, round(100.0 * sum(amount - cost) / sum(amount), 1) AS margin_pct FROM sales GROUP BY region` },
    { kind: "sql", prompt: "The same rule as `SUMX`: return `revenue`, the sum of quantity times price worked out row by row.", setup: r`CREATE TABLE lines (qty int, price int);
INSERT INTO lines VALUES (2,100),(10,5),(1,300);`, bug: true,
      starter: r`SELECT sum(qty) * sum(price) AS revenue FROM lines`,
      solution: r`SELECT sum(qty * price) AS revenue FROM lines` },
  ],
  held: { kind: "sql", prompt: "Return `avg_order_value`: total amount divided by the number of **distinct** orders, rounded to a whole number. One order can have several lines.", setup: r`CREATE TABLE lines (order_id int, amount int);
INSERT INTO lines VALUES (1,100),(1,200),(1,300),(2,100);`,
      starter: r`SELECT round(avg(amount)) AS avg_order_value FROM lines`,
      solution: r`SELECT round(sum(amount)::numeric / count(DISTINCT order_id)) AS avg_order_value FROM lines` },
  interview: [
    { q: "When do you use a calculated column and when a measure?",
      weak: "Columns are easier, so I use them.",
      strong: "A column for a value fixed per row that I filter or group by; a measure for anything aggregated that must respond to the filters. Ratios are always measures, as a ratio of sums.",
      points: ["row versus filter context", "storage", "ratios as measures"],
      followups: [["Why is your grand total not the sum of the rows?", "The measure is re-evaluated over all rows, which is right for ratios and distinct counts."], ["What does SUMX do that SUM cannot?", "It evaluates an expression per row before adding, such as quantity times price."], ["The model is large. What would you cut?", "Unused and high-cardinality columns, and calculated columns that could be measures."]] },
    { q: "Why use DIVIDE?",
      weak: "It is faster to type.",
      strong: "It handles a zero or blank denominator by returning blank or a chosen value instead of an error.",
      points: ["zero denominator", "blank"] },
  ],
  checked: {"source": "Microsoft Learn: Create calculated columns in Power BI Desktop", "url": "https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-calculated-columns", "date": "24 December 2026"},
});
