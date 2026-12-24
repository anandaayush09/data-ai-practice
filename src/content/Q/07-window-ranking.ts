import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Window functions: ranking and top N",
  depth: "working",
  understand: {
    what: "A window function computes over related rows without collapsing them. `ROW_NUMBER`, `RANK` and `DENSE_RANK` number rows within a partition.",
    why: "Top N per group is one of the most asked SQL questions.",
    how: "`OVER (PARTITION BY city ORDER BY total DESC)`. Ties: `ROW_NUMBER` breaks them arbitrarily, `RANK` leaves gaps, `DENSE_RANK` does not.",
    when: "Whenever you need a group's figure next to each row, or a rank.",
    alternatives: "`GROUP BY` when one row per group is enough.",
    misleads: "Filtering a rank needs a wrapping query, and ties can give more or fewer than N rows. Say which tie rule you chose.",
    code: `WITH ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date) AS n
  FROM orders
)
SELECT * FROM ranked WHERE n = 1;`,
  },
  practice: [{ kind: "sql", setup: SHOP, prompt: "Each customer's first paid order: `customer_id`, `id`, `order_date`.",
    starter: "SELECT customer_id, id, order_date FROM orders", solution: `SELECT customer_id, id, order_date FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, id) n
  FROM orders WHERE status = 'paid') x WHERE n = 1` },
    { kind: "sql", setup: SHOP, prompt: "Top product by paid revenue in each city: `city`, `product`, `revenue`. Keep ties.",
      starter: "SELECT city, name, 0 FROM customers", solution: `WITH rev AS (
  SELECT c.city, i.product, SUM(i.qty * i.price) revenue
  FROM customers c JOIN orders o ON o.customer_id=c.id AND o.status='paid' JOIN items i ON i.order_id=o.id
  GROUP BY 1,2)
SELECT city, product, revenue FROM (SELECT *, RANK() OVER (PARTITION BY city ORDER BY revenue DESC) k FROM rev) x WHERE k=1` }],
  interview: [{ q: "Explain ROW_NUMBER, RANK and DENSE_RANK with ties.", weak: "They number the rows.",
    strong: "For scores 90, 90, 80: ROW_NUMBER gives 1, 2, 3 with an arbitrary order among equals, RANK gives 1, 1, 3, and DENSE_RANK gives 1, 1, 2. I add a tie-breaking column when the result must be repeatable.",
    points: ["tie behaviour of all three", "gaps", "deterministic ordering"] }],
  apply: [["E-commerce", "Best seller per category."], ["Healthcare", "Latest reading per patient."], ["Customer support", "Most recent message per ticket."]],
  cards: [["Which ranking leaves gaps after ties?", "`RANK`."], ["How do you get the latest row per group?", "`ROW_NUMBER` ordered descending, keep 1."]],
  more: "PostgreSQL tutorial: window functions.",
});
