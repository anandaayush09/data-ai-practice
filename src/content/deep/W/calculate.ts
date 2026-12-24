import { d, r } from '../../schema';
export default d({
  teach: "`CALCULATE` evaluates an expression under a **changed** filter context. It is the function behind most comparisons.\n\n### Shape\n`CALCULATE(expression, filter1, filter2, …)`. The filters are applied to the context first, then the expression is calculated.\n\n### Add or replace\nA filter such as `sales[region] = \"North\"` **replaces** any existing filter on the region column. So a \"North sales\" card shows the North figure even when the slicer says South. To keep the slicer and add the condition, wrap it: `KEEPFILTERS(sales[region] = \"North\")`, which then returns blank for South.\n\n### Removing filters\n`ALL(column or table)` clears filters, which gives the denominator for a share. `ALLSELECTED` keeps what the user chose in slicers but ignores the visual's own headings.\n\n### Several filters\nSeparate arguments combine with **and**. For \"or\" on one column, use `IN` or `||` within one argument.\n\n### Context transition\nInside a row context, `CALCULATE` turns the current row's values into filters. A measure referenced inside an iterator does this automatically, which explains many surprises.\n\n### Time\nFunctions such as `DATESYTD` and `SAMEPERIODLASTYEAR` are filters you pass to CALCULATE.\n\nFilters written inside CALCULATE should be as narrow as possible. A column condition is faster and easier to reason about than filtering a whole table. When a result looks odd, take the filters out one at a time and watch which change moves the number.\n\n### Common mistakes\n- Expecting a filter argument to add to a slicer on the same column, when it overrides it.\n- Filtering a whole table where one column would do.\n- Nesting CALCULATE until nobody can say which filters apply.\n\nTest a new measure in a table beside the plain one, with the slicer on and off.",
  example: { kind: "sql", setup: r`CREATE TABLE sales (id int, month int, region text, product text, amount int, cost int);
INSERT INTO sales VALUES
(1,1,'North','pen',100,60),(2,1,'South','bag',400,300),(3,2,'North','bag',500,350),
(4,2,'South','pen',200,100),(5,3,'North','pen',300,150),(6,3,'South','bag',100,90);`,
      code: r`SELECT (SELECT sum(amount) FROM sales WHERE region = 'South') AS sales_card,
       (SELECT sum(amount) FROM sales WHERE region = 'North') AS north_sales,
       (SELECT sum(amount) FROM sales WHERE region = 'South' AND region = 'North') AS keepfilters,
       (SELECT sum(amount) FROM sales) AS all_regions`,
      dax: r`North sales = CALCULATE([Sales], sales[region] = "North")
All regions = CALCULATE([Sales], ALL(sales[region]))`,
      output: "sales_card | north_sales | keepfilters | all_regions\n700 | 900 | NULL | 1600",
      steps: ["Imagine the region slicer is set to South.", "The plain measure follows the slicer.", "CALCULATE with region = North replaces that filter.", "KEEPFILTERS would require both, so it is blank.", "ALL removes the region filter."] },
  practice: [
    { kind: "choice", prompt: "The slicer is on South. What does `CALCULATE([Sales], sales[region] = \"North\")` show?",
      options: ["The North total, because the filter replaces the slicer", "Blank, because no row is both in the South and North", "The South total, because slicers take priority", "Both totals added, because the filters are combined"],
      answer: [0], why: "A column filter in CALCULATE overrides an existing filter on that column." },
    { kind: "sql", prompt: "Return `region, sales, north_sales`, where `north_sales` is the North total repeated on every row, as CALCULATE would show it.", setup: r`CREATE TABLE sales (id int, month int, region text, product text, amount int, cost int);
INSERT INTO sales VALUES
(1,1,'North','pen',100,60),(2,1,'South','bag',400,300),(3,2,'North','bag',500,350),
(4,2,'South','pen',200,100),(5,3,'North','pen',300,150),(6,3,'South','bag',100,90);`,
      starter: r`SELECT region, sum(amount) AS sales FROM sales GROUP BY region`,
      solution: r`SELECT region, sum(amount) AS sales,
       (SELECT sum(amount) FROM sales WHERE region = 'North') AS north_sales
FROM sales GROUP BY region` },
    { kind: "sql", prompt: "This “bag share” divides by bag sales only, so it always says 100. Return `region, bag_pct`: bag sales as a share of **all** sales in that region, rounded to 1 decimal.", setup: r`CREATE TABLE sales (id int, month int, region text, product text, amount int, cost int);
INSERT INTO sales VALUES
(1,1,'North','pen',100,60),(2,1,'South','bag',400,300),(3,2,'North','bag',500,350),
(4,2,'South','pen',200,100),(5,3,'North','pen',300,150),(6,3,'South','bag',100,90);`, bug: true,
      starter: r`SELECT region, round(100.0 * sum(amount) / sum(amount), 1) AS bag_pct FROM sales WHERE product = 'bag' GROUP BY region`,
      solution: r`SELECT region, round(100.0 * sum(amount) FILTER (WHERE product = 'bag') / sum(amount), 1) AS bag_pct FROM sales GROUP BY region` },
  ],
  held: { kind: "sql", prompt: "Return `month, sales, vs_month_1`: each month’s total minus the month 1 total, ordered by month.", setup: r`CREATE TABLE sales (id int, month int, region text, product text, amount int, cost int);
INSERT INTO sales VALUES
(1,1,'North','pen',100,60),(2,1,'South','bag',400,300),(3,2,'North','bag',500,350),
(4,2,'South','pen',200,100),(5,3,'North','pen',300,150),(6,3,'South','bag',100,90);`, ordered: true,
      starter: r`SELECT month, sum(amount) AS sales FROM sales GROUP BY month ORDER BY month`,
      solution: r`SELECT month, sum(amount) AS sales,
       sum(amount) - (SELECT sum(amount) FROM sales WHERE month = 1) AS vs_month_1
FROM sales GROUP BY month ORDER BY month` },
  interview: [
    { q: "What does CALCULATE do?",
      weak: "It calculates a formula.",
      strong: "It changes the filter context, adding, replacing or removing filters, and then evaluates the expression. It also turns row context into filter context.",
      points: ["modifies filters", "replace versus keep", "context transition"],
      followups: [["How do you keep the user’s slicer and add a condition?", "Wrap the condition in KEEPFILTERS."], ["ALL or ALLSELECTED for percent of visible total?", "ALLSELECTED, so the share is of what the user picked."], ["A measure inside SUMX gives odd results.", "Context transition makes each row a filter; duplicate rows then count together."]] },
    { q: "How would you show last year beside this year?",
      weak: "Copy last year’s numbers in.",
      strong: "CALCULATE the same measure with a date filter such as SAMEPERIODLASTYEAR over a proper date table.",
      points: ["same measure", "date table"] },
  ],
  checked: {"source": "Microsoft Learn: DAX CALCULATE function", "url": "https://learn.microsoft.com/en-us/dax/calculate-function-dax", "date": "24 December 2026"},
});
