import { c } from '../schema';
export default c({
  title: "Segmentation",
  depth: "working",
  understand: {
    what: "Splitting customers or items into groups that behave differently and call for different actions, such as recency, frequency and value.",
    why: "Averages hide that a few groups drive the result.",
    how: "Choose segments from the decision. Keep them few, mutually exclusive and stable enough to act on. Report size, value and the action for each.",
    when: "Targeting, prioritising, explaining a change.",
    alternatives: "Clustering when you do not know the groups; simple rules are easier to use.",
    misleads: "Segments defined by the outcome explain nothing. Slicing until something looks significant finds noise.",
  },
  practice: [
    { kind: "sql", prompt: "Label each customer `high` (total paid 1000 or more), else `low`, and return `segment, customers, revenue`.",
      setup: "CREATE TABLE orders(customer_id int, amount numeric); INSERT INTO orders VALUES (1,700),(1,500),(2,200),(3,1500),(4,100),(4,150);",
      starter: "SELECT 'all' AS segment, COUNT(*) AS customers, SUM(amount) AS revenue FROM orders",
      solution: "WITH t AS (SELECT customer_id, SUM(amount) AS total FROM orders GROUP BY 1) SELECT CASE WHEN total >= 1000 THEN 'high' ELSE 'low' END AS segment, COUNT(*) AS customers, SUM(total) AS revenue FROM t GROUP BY 1" },
  ],
  interview: [{ q: "How would you segment our customers?", weak: "By age and city.",
    strong: "First what we will do differently per group. For retention, recency, frequency and value from orders usually beats demographics. I check the groups differ in behaviour, are big enough, and give each an action.",
    points: ["start from the action", "behaviour based", "size and difference"] }],
  apply: [["Banking", "Customers by product usage."], ["Healthcare", "Patients by follow-up risk."], ["Recruiting", "Roles by time to fill."]],
  cards: [["What is RFM?", "Recency, frequency, monetary value."], ["What makes a segment useful?", "It leads to a different action."]],
  more: "Your Data Analyst guide: business cases.",
});
