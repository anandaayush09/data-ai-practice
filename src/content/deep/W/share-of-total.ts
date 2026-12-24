import { d, r } from '../../schema';
export default d({
  teach: "A share answers \"how big is this part\". The whole work is deciding **what the whole is**.\n\n### The pattern\n`Share = DIVIDE([Sales], CALCULATE([Sales], ALL(Product)))`. The numerator follows the current cell. The denominator removes the product filter and keeps everything else.\n\n### Which denominator\n- `ALL(Product)`: of all products, ignoring product filters, but still within the chosen region and month.\n- `ALLSELECTED(Product)`: of the products the user picked, so visible shares add to 100%.\n- `ALL(sales)`: of everything ever, ignoring every slicer. Rarely what is meant.\n\nSay it in words under the visual: \"share of North sales in January\".\n\n### Reading a share\nA share can rise while sales fall, if the rest fell faster. Always show the absolute figure next to it. Shares also move when something else is launched or removed.\n\n### Changes in share\nReport them in **percentage points**: from 20% to 25% is 5 points, not 5 percent.\n\n### Small wholes\nA 100% share of three orders means nothing. Show counts, and hide shares on tiny groups.\n\nWhen a share is compared between periods, check that the list of items is the same in both. A new product lowers every other share even if nothing else changed. If categories overlap, shares can add to more than 100 percent, which should be said rather than hidden.\n\n### Common mistakes\n- A denominator that keeps the product filter, so every row is 100%.\n- `ALL` on the wrong table, so slicers stop working on the share.\n- Adding percentages from different wholes.\n- Pie charts with many thin slices; a sorted bar is easier to compare.",
  example: { kind: "sql", setup: r`CREATE TABLE sales (id int, month int, region text, product text, amount int, cost int);
INSERT INTO sales VALUES
(1,1,'North','pen',100,60),(2,1,'South','bag',400,300),(3,2,'North','bag',500,350),
(4,2,'South','pen',200,100),(5,3,'North','pen',300,150),(6,3,'South','bag',100,90);`,
      code: r`SELECT region, product, sum(amount) AS sales,
  round(100.0 * sum(amount) / sum(sum(amount)) OVER (), 1) AS of_all,
  round(100.0 * sum(amount) / sum(sum(amount)) OVER (PARTITION BY region), 1) AS of_region
FROM sales
GROUP BY region, product
ORDER BY region, product`,
      dax: r`Share of region = DIVIDE([Sales], CALCULATE([Sales], ALL(sales[product])))`,
      output: "region | product | sales | of_all | of_region\nNorth | bag | 500 | 31.3 | 55.6\nNorth | pen | 400 | 25 | 44.4\nSouth | bag | 500 | 31.3 | 71.4\nSouth | pen | 200 | 12.5 | 28.6",
      steps: ["The same sales figure is divided by two different wholes.", "`OVER ()` uses every row, so that column adds to 100 overall.", "Partitioning by region makes each region add to 100.", "State which whole you used."] },
  practice: [
    { kind: "choice", prompt: "A product’s share rose from 20% to 30% while total sales halved. What happened to its sales?",
      options: ["They fell, by about a quarter", "They rose, by about a tenth", "They stayed exactly the same", "They doubled over the period"],
      answer: [0], why: "30% of half is 15% of the old total, down from 20%." },
    { kind: "sql", prompt: "Return `region, product, pct`: each product’s share of its **region**, rounded to 1 decimal.", setup: r`CREATE TABLE sales (id int, month int, region text, product text, amount int, cost int);
INSERT INTO sales VALUES
(1,1,'North','pen',100,60),(2,1,'South','bag',400,300),(3,2,'North','bag',500,350),
(4,2,'South','pen',200,100),(5,3,'North','pen',300,150),(6,3,'South','bag',100,90);`,
      starter: r`SELECT region, product, round(100.0 * sum(amount) / (SELECT sum(amount) FROM sales), 1) AS pct FROM sales GROUP BY region, product`,
      solution: r`SELECT region, product, round(100.0 * sum(amount) / sum(sum(amount)) OVER (PARTITION BY region), 1) AS pct
FROM sales GROUP BY region, product` },
    { kind: "sql", prompt: "Every row says 100 because the denominator is grouped too. Return `product, pct` of all sales, rounded to 1 decimal.", setup: r`CREATE TABLE sales (id int, month int, region text, product text, amount int, cost int);
INSERT INTO sales VALUES
(1,1,'North','pen',100,60),(2,1,'South','bag',400,300),(3,2,'North','bag',500,350),
(4,2,'South','pen',200,100),(5,3,'North','pen',300,150),(6,3,'South','bag',100,90);`, bug: true,
      starter: r`SELECT product, round(100.0 * sum(amount) / sum(amount), 1) AS pct FROM sales GROUP BY product`,
      solution: r`SELECT product, round(100.0 * sum(amount) / sum(sum(amount)) OVER (), 1) AS pct FROM sales GROUP BY product` },
  ],
  held: { kind: "sql", prompt: "Return `month, bag_share_change`: the change in bag share of monthly sales from the previous month in percentage points, rounded to 1 decimal, for months 2 and 3, ordered.", setup: r`CREATE TABLE sales (id int, month int, region text, product text, amount int, cost int);
INSERT INTO sales VALUES
(1,1,'North','pen',100,60),(2,1,'South','bag',400,300),(3,2,'North','bag',500,350),
(4,2,'South','pen',200,100),(5,3,'North','pen',300,150),(6,3,'South','bag',100,90);`, ordered: true,
      starter: r`SELECT month, 0 AS bag_share_change FROM sales GROUP BY month ORDER BY month`,
      solution: r`WITH m AS (
  SELECT month, 100.0 * coalesce(sum(amount) FILTER (WHERE product = 'bag'), 0) / sum(amount) AS share
  FROM sales GROUP BY month
), d AS (
  SELECT month, round(share - lag(share) OVER (ORDER BY month), 1) AS bag_share_change FROM m
)
SELECT * FROM d WHERE bag_share_change IS NOT NULL ORDER BY month` },
  interview: [
    { q: "A product’s share went up. Is that good news?",
      weak: "Yes, share is up.",
      strong: "Not necessarily: its sales may be flat or falling while others fell more. I look at absolute sales, the size of the whole, the mix, and report the change in percentage points.",
      points: ["absolute as well", "whole changed", "percentage points"],
      followups: [["Which denominator did you use?", "I name it: all products within the current region and period."], ["Shares in a visual add to 40%. Why?", "The denominator includes products filtered out of view; ALLSELECTED would make them add to 100."], ["A region shows 100% share for one product.", "Check how many orders that is; a tiny base makes shares meaningless."]] },
    { q: "How do you write share of total in DAX?",
      weak: "Divide by the grand total number.",
      strong: "DIVIDE the measure by CALCULATE of the same measure with the relevant filter removed by ALL or ALLSELECTED.",
      points: ["remove one filter", "DIVIDE"] },
  ],
  checked: {"source": "Microsoft Learn: DAX ALL function", "url": "https://learn.microsoft.com/en-us/dax/all-function-dax", "date": "24 December 2026"},
});
