import { c } from '../schema';
export default c({
  title: "Star schema",
  depth: "working",
  understand: {
    what: "One fact table of events (sales, visits) surrounded by dimension tables that describe them (date, product, customer, region).",
    why: "Filters flow simply from dimensions to facts, measures stay short and totals behave.",
    how: "Keep numbers and keys in the fact table; move descriptions to dimensions with one row per key; add a date table with every day.",
    when: "Almost every Power BI model.",
    alternatives: "One wide flat table for a tiny one-off report; a snowflake when dimensions are themselves normalised.",
    misleads: "A dimension with a repeated key, or two fact tables joined directly, multiplies rows and produces totals that look plausible.",
  },
  practice: [
    { kind: "sql", prompt: "A star schema query: total `amount` by product `category`, joining the fact to its dimension.",
      setup: "CREATE TABLE dim_product(product_id int PRIMARY KEY, category text); INSERT INTO dim_product VALUES (1,'Bags'),(2,'Home'); CREATE TABLE fact_sales(sale_id int, product_id int, amount numeric); INSERT INTO fact_sales VALUES (1,1,400),(2,2,250),(3,1,600),(4,2,100);",
      starter: "SELECT 'Bags' AS category, 0 AS total", solution: "SELECT p.category, SUM(f.amount) AS total FROM fact_sales f JOIN dim_product p USING (product_id) GROUP BY p.category" },
    { kind: "choice", prompt: "Which of these belong in the **fact** table of a sales model?", options: ["quantity", "product_id", "product colour", "customer city"], answer: [0, 1], why: "Facts hold measurements and keys. Colour and city describe a product and a customer, so they belong in dimensions." },
  ],
  interview: [{ q: "Why model a star instead of loading one big table?", weak: "It is the Power BI rule.",
    strong: "Descriptions are stored once, filters flow one way from dimensions to the fact, the model is smaller and measures are simpler. It also lets two fact tables, such as sales and targets, share the same dimensions.",
    points: ["facts and dimensions", "filter direction", "shared dimensions"] }],
  apply: [["Banking", "Transactions with account, branch and date dimensions."], ["Healthcare", "Visits with patient, doctor and department dimensions."], ["Logistics", "Shipments with route, carrier and date dimensions."]],
  cards: [["What is one row of a fact table?", "One event at the chosen grain."], ["Why a separate date table?", "Time intelligence needs a continuous list of dates."]],
  more: "Microsoft Learn: Understand star schema and the importance for Power BI.",
});
