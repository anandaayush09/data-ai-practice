import { d, r } from '../../schema';
export default d({
  teach: "Relationships tell Power BI how a choice in one table filters another. Most wrong totals come from grain and relationships, not from DAX.\n\n### One-to-many\nThe **one** side has a unique key, usually a dimension. The **many** side is the fact. Filters flow from one to many. Choosing a region narrows the sales.\n\n### Grain\nThe grain is what one row stands for. Sales may be per order line and targets per region per month. Joining them directly repeats each target once for every sale line, so the target is inflated many times.\n\n### Comparing two grains\nDo not relate two fact tables to each other. Relate both to the shared dimensions, region and date, and let each be filtered and summed separately. In SQL, the same idea is to **aggregate each side first and then join**.\n\n### Cross-filter direction\nSingle direction is the safe default. Two-way filtering can make several paths between tables, giving results that depend on the route. Use it only for a specific need, such as a bridge table.\n\n### Many-to-many\nAccounts with several owners need a bridge table. Decide what a total means when a value belongs to two groups, because groups will add to more than the whole.\n\n### Checks\n- Is the key on the one side truly unique?\n- Does the total stay the same when you add a dimension to a visual?\n- Is there a blank group of unmatched rows?\n\n### Common mistakes\n- Relating on names instead of ids.\n- Turning on two-way filtering to make a slicer work.\n- Accepting an automatically created relationship without reading it.",
  example: { kind: "sql", setup: r`CREATE TABLE product (product_id int, name text, category text);
INSERT INTO product VALUES (1,'pen','stationery'),(2,'pad','stationery'),(3,'bag','travel'),(4,'trunk','travel');
CREATE TABLE fact_sales (sale_id int, product_id int, region text, amount int);
INSERT INTO fact_sales VALUES (1,1,'North',100),(2,2,'North',50),(3,3,'South',400),(4,1,'South',150),(5,3,'North',300),(6,9,'North',70);
CREATE TABLE targets (region text, month int, target int);
INSERT INTO targets VALUES ('North',1,200),('North',2,300),('South',1,300),('South',2,200);`,
      code: r`SELECT 'joined first' AS method, sum(t.target) AS target
FROM fact_sales f JOIN targets t ON t.region = f.region
UNION ALL
SELECT 'targets alone', sum(target) FROM targets`,
      dax: r`Target = SUM(targets[target])
-- both facts relate to a Region dimension, not to each other`,
      output: "method | target\njoined first | 3000\ntargets alone | 1000",
      steps: ["Joining sales to targets on region repeats each target row once for every sale.", "The first figure is several times too large.", "Summing the targets on their own gives the real figure.", "A model avoids this by filtering both facts from a shared region table."] },
  practice: [
    { kind: "choice", prompt: "In a one-to-many relationship between product and sales, which statement is right?",
      options: ["Product ids are unique in product, and filters flow from product to sales", "Product ids are unique in sales, and filters flow from sales to product", "Both tables need unique ids, and filters flow in both directions at once", "Neither table needs unique ids, as Power BI removes repeats while loading"],
      answer: [0], why: "The one side is the dimension with a unique key." },
    { kind: "sql", prompt: "Return `region, sales, target` with each summed on its own grain.", setup: r`CREATE TABLE product (product_id int, name text, category text);
INSERT INTO product VALUES (1,'pen','stationery'),(2,'pad','stationery'),(3,'bag','travel'),(4,'trunk','travel');
CREATE TABLE fact_sales (sale_id int, product_id int, region text, amount int);
INSERT INTO fact_sales VALUES (1,1,'North',100),(2,2,'North',50),(3,3,'South',400),(4,1,'South',150),(5,3,'North',300),(6,9,'North',70);
CREATE TABLE targets (region text, month int, target int);
INSERT INTO targets VALUES ('North',1,200),('North',2,300),('South',1,300),('South',2,200);`, bug: true,
      starter: r`SELECT f.region, sum(f.amount) AS sales, sum(t.target) AS target
FROM fact_sales f JOIN targets t ON t.region = f.region
GROUP BY f.region`,
      solution: r`WITH s AS (SELECT region, sum(amount) AS sales FROM fact_sales GROUP BY region),
     t AS (SELECT region, sum(target) AS target FROM targets GROUP BY region)
SELECT s.region, s.sales, t.target FROM s JOIN t ON t.region = s.region` },
    { kind: "sql", prompt: "Before relating on `product_id`, prove the key is unique: return the ids that appear more than once in `product_raw`.", setup: r`CREATE TABLE product_raw (product_id int, name text);
INSERT INTO product_raw VALUES (1,'pen'),(2,'bag'),(2,'Bag'),(3,'cap'),(3,'cap'),(4,'pad');`,
      starter: r`SELECT product_id FROM product_raw`,
      solution: r`SELECT product_id FROM product_raw GROUP BY product_id HAVING count(*) > 1` },
  ],
  held: { kind: "sql", prompt: "Return `region, achieved_pct`: sales as a percentage of target for month 1 targets only, rounded to the nearest whole number. Sales have no month here, so use each region’s total sales.", setup: r`CREATE TABLE product (product_id int, name text, category text);
INSERT INTO product VALUES (1,'pen','stationery'),(2,'pad','stationery'),(3,'bag','travel'),(4,'trunk','travel');
CREATE TABLE fact_sales (sale_id int, product_id int, region text, amount int);
INSERT INTO fact_sales VALUES (1,1,'North',100),(2,2,'North',50),(3,3,'South',400),(4,1,'South',150),(5,3,'North',300),(6,9,'North',70);
CREATE TABLE targets (region text, month int, target int);
INSERT INTO targets VALUES ('North',1,200),('North',2,300),('South',1,300),('South',2,200);`,
      starter: r`SELECT region, 100 AS achieved_pct FROM targets WHERE month = 1`,
      solution: r`WITH s AS (SELECT region, sum(amount) AS sales FROM fact_sales GROUP BY region)
SELECT s.region, round(100.0 * s.sales / t.target) AS achieved_pct
FROM s JOIN targets t ON t.region = s.region AND t.month = 1` },
  interview: [
    { q: "Your target card shows a figure many times too large. Why?",
      weak: "The data must be duplicated at source.",
      strong: "The target is at a coarser grain than the sales and is being repeated by a join or relationship. I keep them as separate facts filtered by shared dimensions, or aggregate each before joining.",
      points: ["grain mismatch", "repeated rows", "shared dimensions"],
      followups: [["How would you prove it?", "Compare the card with a plain sum of the target table and count rows after the join."], ["A visual shows the same target on every product.", "Targets have no product column, so the product filter cannot reach them; hide it or return blank at that level."], ["Would DISTINCT fix it?", "No: two genuinely equal targets would collapse into one."]] },
    { q: "When would you use two-way filtering?",
      weak: "Whenever a slicer does not work.",
      strong: "Rarely: for a bridge table or a specific need, after checking it creates no second path. I prefer a measure that states the filter.",
      points: ["ambiguity", "explicit measure"] },
  ],
  checked: {"source": "Microsoft Learn: Model relationships in Power BI Desktop", "url": "https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-relationships-understand", "date": "24 December 2026"},
});
