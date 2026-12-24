import { d, r } from '../../schema';
export default d({
  teach: "Every number in a report is calculated over some rows. The **filter context** is the set of filters that decides which.\n\n### Where filters come from\nSlicers, the row and column headings of a visual, other visuals you click, page and report filters, and filters written in the measure. They combine with **and**.\n\n### One measure, many answers\n`Sales = SUM(sales[amount])` has no conditions. On a card it gives the total. In a table by region, each row supplies a region filter, so each row shows that region. The formula did not change; the context did.\n\n### Totals\nThe total row has no filter from the heading, so the measure runs over all rows left by the slicers.\n\n### How filters travel\nA filter on a dimension flows along relationships to the fact. It does not flow back from fact to dimension in a single-direction relationship.\n\n### Row context is different\nIn a calculated column or an iterator, there is a **current row**, which by itself filters nothing. `CALCULATE` turns the current row into a filter: this is called context transition.\n\n### Reading a surprising number\nAsk: which filters are on this cell? Check the slicers, the visual's headings, hidden filters in the filter pane, and relationships. The \"Filters affecting this visual\" icon lists them.\n\n### Common mistakes\n- Expecting a measure to \"remember\" a row it is not in.\n- Forgetting a page filter set weeks ago.\n- Thinking the total is the rows added together.\n- Writing a new measure for each region when the context already does it.",
  example: { kind: "sql", setup: r`CREATE TABLE sales (id int, month int, region text, product text, amount int, cost int);
INSERT INTO sales VALUES
(1,1,'North','pen',100,60),(2,1,'South','bag',400,300),(3,2,'North','bag',500,350),
(4,2,'South','pen',200,100),(5,3,'North','pen',300,150),(6,3,'South','bag',100,90);`,
      code: r`SELECT coalesce(region, 'Total') AS region, sum(amount) AS sales
FROM sales
WHERE month >= 2
GROUP BY ROLLUP (region)
ORDER BY region`,
      dax: r`Sales = SUM(sales[amount])`,
      output: "region | sales\nNorth | 800\nSouth | 300\nTotal | 1100",
      steps: ["The WHERE clause plays the part of a month slicer.", "Each region row adds its own filter.", "The total row has only the slicer, not a region.", "The formula, a plain sum, is the same in every row."] },
  practice: [
    { kind: "choice", prompt: "A table visual lists products. A slicer shows region = North. Which rows does a product’s cell add up?",
      options: ["Sales of that product that are also in the North region", "All sales of that product, ignoring the region slicer", "All sales in the North region, whichever the product", "Sales of that product or sales in the North region"],
      answer: [0], why: "Filters from the slicer and the row heading combine with and." },
    { kind: "sql", prompt: "Return what a card shows with slicers region = South and month = 1: a single column `sales`.", setup: r`CREATE TABLE sales (id int, month int, region text, product text, amount int, cost int);
INSERT INTO sales VALUES
(1,1,'North','pen',100,60),(2,1,'South','bag',400,300),(3,2,'North','bag',500,350),
(4,2,'South','pen',200,100),(5,3,'North','pen',300,150),(6,3,'South','bag',100,90);`,
      starter: r`SELECT sum(amount) AS sales FROM sales`,
      solution: r`SELECT sum(amount) AS sales FROM sales WHERE region = 'South' AND month = 1` },
    { kind: "sql", prompt: "This “total” row adds the rows shown, which is wrong for a distinct count. Return `customers`: the number of distinct customers overall.", setup: r`CREATE TABLE orders (customer text, month int);
INSERT INTO orders VALUES ('a',1),('a',2),('b',1),('c',2),('b',2);`, bug: true,
      starter: r`SELECT sum(n) AS customers FROM (SELECT count(DISTINCT customer) AS n FROM orders GROUP BY month) AS m`,
      solution: r`SELECT count(DISTINCT customer) AS customers FROM orders` },
  ],
  held: { kind: "sql", prompt: "Return the matrix cells for slicer month = 2: `region, product, sales`.", setup: r`CREATE TABLE sales (id int, month int, region text, product text, amount int, cost int);
INSERT INTO sales VALUES
(1,1,'North','pen',100,60),(2,1,'South','bag',400,300),(3,2,'North','bag',500,350),
(4,2,'South','pen',200,100),(5,3,'North','pen',300,150),(6,3,'South','bag',100,90);`,
      starter: r`SELECT region, product, sum(amount) AS sales FROM sales GROUP BY region, product`,
      solution: r`SELECT region, product, sum(amount) AS sales FROM sales WHERE month = 2 GROUP BY region, product` },
  interview: [
    { q: "Explain filter context to a new analyst.",
      weak: "It is the filters pane.",
      strong: "Each cell has its own set of filters from slicers, headings, clicks and page settings. The measure is calculated over only the rows that pass them, so one formula gives a different answer in each cell, including the total.",
      points: ["per cell", "sources of filters", "total is recalculated"],
      followups: [["How is row context different?", "It is the current row in a column or iterator and filters nothing until CALCULATE converts it."], ["A slicer has no effect on a measure. Why?", "There is no relationship path from that table, or the measure removes the filter."], ["How do you investigate a wrong cell?", "List its filters, then reproduce them in a query on the source."]] },
    { q: "Why can a total differ from the sum of its rows?",
      weak: "Rounding only.",
      strong: "It is evaluated in its own context: distinct counts and ratios are recomputed over all rows, and overlapping groups count once.",
      points: ["recomputed", "overlap and ratios"] },
  ],
  checked: {"source": "Microsoft Learn: DAX overview: context", "url": "https://learn.microsoft.com/en-us/dax/dax-overview", "date": "24 December 2026"},
});
