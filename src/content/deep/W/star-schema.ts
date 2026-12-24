import { d, r } from '../../schema';
export default d({
  teach: "A star schema keeps events in one **fact** table and descriptions in **dimension** tables around it. It is the shape Power BI is designed to work with.\n\n### Facts and dimensions\nA fact row is one event at a stated **grain**, such as one order line. It holds keys and numbers: quantity, amount. A dimension row describes a thing: product, customer, date. It holds the words you group and filter by.\n\n### Why not one wide table\nRepeating product names and categories on every sale wastes space, lets spellings drift, and cannot show a product with no sales. It also makes two fact tables, such as sales and targets, very hard to combine.\n\n### Relationships\nEach dimension joins to the fact one-to-many, and filters flow from the dimension to the fact. Choosing a category narrows the sales.\n\n### Date table\nMake a dedicated date dimension with every day, and relate facts to it. Month, quarter and financial year are columns there.\n\n### Choose the grain first\nWrite one sentence: \"one row per order line\". Everything in the fact must be true at that level. A target per month does not belong on each sale; it goes in its own fact table sharing the same dimensions.\n\n### Keys that do not match\nSales with a product missing from the dimension show up as a blank row. Count them and fix the source.\n\n### Common mistakes\n- Joining fact to fact directly.\n- Using two-way filtering to patch a bad design.\n- Keeping free text in the fact table.\n- Snowflaking a small dimension into a chain of tables.",
  example: { kind: "sql", setup: r`CREATE TABLE product (product_id int, name text, category text);
INSERT INTO product VALUES (1,'pen','stationery'),(2,'pad','stationery'),(3,'bag','travel'),(4,'trunk','travel');
CREATE TABLE fact_sales (sale_id int, product_id int, region text, amount int);
INSERT INTO fact_sales VALUES (1,1,'North',100),(2,2,'North',50),(3,3,'South',400),(4,1,'South',150),(5,3,'North',300),(6,9,'North',70);
CREATE TABLE targets (region text, month int, target int);
INSERT INTO targets VALUES ('North',1,200),('North',2,300),('South',1,300),('South',2,200);`,
      code: r`SELECT coalesce(p.category, '(blank)') AS category, sum(f.amount) AS sales
FROM fact_sales f
LEFT JOIN product p ON p.product_id = f.product_id
GROUP BY 1
ORDER BY 1`,
      dax: r`Sales = SUM(fact_sales[amount])`,
      output: "category | sales\n(blank) | 70\nstationery | 300\ntravel | 700",
      steps: ["Each sale joins to one product row.", "Grouping uses a column from the dimension and summing uses the fact.", "Product 9 is missing from the dimension, so its sale appears under (blank).", "Power BI shows the same blank row when keys do not match."] },
  practice: [
    { kind: "choice", prompt: "Which belongs in a **dimension** table of a sales model?",
      options: ["The category and brand of each product", "The quantity and value of each order line", "The discount given on each order line", "The time at which each payment was made"],
      answer: [0], why: "Descriptions used to group and filter live in dimensions." },
    { kind: "sql", prompt: "List the names of products that have **no** sales, ordered by name. A single wide table could not answer this.", setup: r`CREATE TABLE product (product_id int, name text, category text);
INSERT INTO product VALUES (1,'pen','stationery'),(2,'pad','stationery'),(3,'bag','travel'),(4,'trunk','travel');
CREATE TABLE fact_sales (sale_id int, product_id int, region text, amount int);
INSERT INTO fact_sales VALUES (1,1,'North',100),(2,2,'North',50),(3,3,'South',400),(4,1,'South',150),(5,3,'North',300),(6,9,'North',70);
CREATE TABLE targets (region text, month int, target int);
INSERT INTO targets VALUES ('North',1,200),('North',2,300),('South',1,300),('South',2,200);`, ordered: true,
      starter: r`SELECT name FROM product ORDER BY name`,
      solution: r`SELECT p.name FROM product p
LEFT JOIN fact_sales f ON f.product_id = p.product_id
WHERE f.sale_id IS NULL
ORDER BY p.name` },
    { kind: "sql", prompt: "This report loses a sale whose product is not in the dimension, so it disagrees with finance. Keep every sale and label the unknown ones `unknown`: return `category, sales`.", setup: r`CREATE TABLE product (product_id int, name text, category text);
INSERT INTO product VALUES (1,'pen','stationery'),(2,'pad','stationery'),(3,'bag','travel'),(4,'trunk','travel');
CREATE TABLE fact_sales (sale_id int, product_id int, region text, amount int);
INSERT INTO fact_sales VALUES (1,1,'North',100),(2,2,'North',50),(3,3,'South',400),(4,1,'South',150),(5,3,'North',300),(6,9,'North',70);
CREATE TABLE targets (region text, month int, target int);
INSERT INTO targets VALUES ('North',1,200),('North',2,300),('South',1,300),('South',2,200);`, bug: true,
      starter: r`SELECT p.category, sum(f.amount) AS sales FROM fact_sales f JOIN product p USING (product_id) GROUP BY 1`,
      solution: r`SELECT coalesce(p.category, 'unknown') AS category, sum(f.amount) AS sales
FROM fact_sales f LEFT JOIN product p USING (product_id) GROUP BY 1` },
  ],
  held: { kind: "sql", prompt: "Return `category, orders, sales` for the North region, including only categories that have North sales that match a product.", setup: r`CREATE TABLE product (product_id int, name text, category text);
INSERT INTO product VALUES (1,'pen','stationery'),(2,'pad','stationery'),(3,'bag','travel'),(4,'trunk','travel');
CREATE TABLE fact_sales (sale_id int, product_id int, region text, amount int);
INSERT INTO fact_sales VALUES (1,1,'North',100),(2,2,'North',50),(3,3,'South',400),(4,1,'South',150),(5,3,'North',300),(6,9,'North',70);
CREATE TABLE targets (region text, month int, target int);
INSERT INTO targets VALUES ('North',1,200),('North',2,300),('South',1,300),('South',2,200);`,
      starter: r`SELECT category FROM product`,
      solution: r`SELECT p.category, count(*) AS orders, sum(f.amount) AS sales
FROM fact_sales f JOIN product p USING (product_id)
WHERE f.region = 'North'
GROUP BY p.category` },
  interview: [
    { q: "Why model a star instead of loading one big table?",
      weak: "It looks more professional.",
      strong: "Dimensions hold each description once and filter the facts predictably; the model is smaller, measures are simpler, things with no events can still appear, and facts at different grains can share dimensions.",
      points: ["one description once", "simple filtering", "several facts"],
      followups: [["What is the grain of your fact table?", "I state it in one sentence, such as one row per order line, and check that the key is unique at that level."], ["A customer moves city. What happens to history?", "Decide whether to overwrite or keep a new row with dates; the latter keeps old sales in the old city."], ["When is one table acceptable?", "A small one-off analysis with a single subject."]] },
    { q: "What is a blank row in a slicer telling you?",
      weak: "It is a Power BI bug.",
      strong: "Some fact rows have keys with no match in that dimension. I list them and fix the source or add an unknown member.",
      points: ["unmatched keys", "fix at source"] },
  ],
  checked: {"source": "Microsoft Learn: Understand star schema and its importance for Power BI", "url": "https://learn.microsoft.com/en-us/power-bi/guidance/star-schema", "date": "24 December 2026"},
});
