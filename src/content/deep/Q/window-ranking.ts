import { d, r } from '../../schema';
import { SHOP, STAFF } from '../../data';
export default d({
  teach: "A window function calculates across related rows without collapsing them. `GROUP BY` gives one row per group; a window function keeps every row and adds a column.\n\n### The shape\n`function() OVER (PARTITION BY group_columns ORDER BY sort_columns)`. `PARTITION BY` restarts the calculation for each group. `ORDER BY` sets the order inside it. Leave out `PARTITION BY` and the whole result is one group.\n\n### The three ranking functions\nFor scores 90, 80, 80, 70:\n\n| Function | Result | Use it for |\n|---|---|---|\n| `ROW_NUMBER` | 1, 2, 3, 4 | exactly one row per group |\n| `RANK` | 1, 2, 2, 4 | competition places |\n| `DENSE_RANK` | 1, 2, 2, 3 | the top N distinct values |\n\n`ROW_NUMBER` picks between tied rows arbitrarily unless the `ORDER BY` is unique. Add a second column so the answer is repeatable.\n\n### Top N per group\nThis is the most common interview pattern. Number the rows in a subquery or CTE, then filter outside. You cannot put a window function in `WHERE`, because windows are computed after filtering.\n\n### Ties are a product question\n\"Top 3 products\" with two tied third places: do you return three or four? Ask. Then choose `ROW_NUMBER` for exactly three, or `RANK` or `DENSE_RANK` to keep ties.\n\n### Filtering before ranking\nRows removed by `WHERE` are not ranked. \"Each customer's first paid order\" filters to paid first. Filtering after ranking would instead ask whether their first order happened to be paid, which is a different question.\n\n### Other useful ones\n`NTILE(4)` splits rows into quarters, and `PERCENT_RANK` places a row between 0 and 1.",
  example: { kind: "sql", setup: r`CREATE TABLE scores(team text, name text, score int);
INSERT INTO scores VALUES ('A','Asha',90),('A','Bilal',80),('A','Chitra',80),('A','Dev',70),('B','Esha',60),('B','Farah',55);`,
      code: r`SELECT team, name, score,
       ROW_NUMBER() OVER w AS row_no,
       RANK()       OVER w AS rnk,
       DENSE_RANK() OVER w AS dense
FROM scores
WINDOW w AS (PARTITION BY team ORDER BY score DESC)
ORDER BY team, score DESC, name;`,
      output: "team | name | score | row_no | rnk | dense\nA | Asha | 90 | 1 | 1 | 1\nA | Bilal | 80 | 2 | 2 | 2\nA | Chitra | 80 | 3 | 2 | 2\nA | Dev | 70 | 4 | 4 | 3\nB | Esha | 60 | 1 | 1 | 1\nB | Farah | 55 | 2 | 2 | 2",
      steps: ["`WINDOW w` names one window so three functions can share it.", "Bilal and Chitra tie on 80, so `RANK` and `DENSE_RANK` give both 2. `ROW_NUMBER` gives them 2 and 3, and which gets which is not guaranteed.", "Dev comes next: `RANK` skips to 4, `DENSE_RANK` carries on at 3.", "`PARTITION BY team` starts the numbering again at 1 for team B."] },
  practice: [
    { kind: "sql", prompt: "Number all orders by `amount`, largest first, breaking ties by `id`: return `id`, `n`.", setup: SHOP,
      starter: r`SELECT id, 1 AS n FROM orders`,
      solution: r`SELECT id, ROW_NUMBER() OVER (ORDER BY amount DESC, id) AS n FROM orders` },
    { kind: "sql", prompt: "Return `name` and `salary` of the highest paid person in each department that has employees. Keep ties. Ignore people with no department.", setup: STAFF,
      starter: r`SELECT name, MAX(salary) AS salary FROM employees GROUP BY name`,
      solution: r`SELECT name, salary FROM (
  SELECT name, salary, RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS r
  FROM employees WHERE dept_id IS NOT NULL
) x WHERE r = 1` },
    { kind: "sql", prompt: "This should return the fifth highest distinct salary (column `salary`). A tie makes it wrong. Fix it.", setup: STAFF, bug: true,
      starter: r`SELECT salary FROM employees ORDER BY salary DESC OFFSET 4 LIMIT 1`,
      solution: r`SELECT DISTINCT salary FROM (
  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS r FROM employees
) x WHERE r = 5` },
  ],
  held: { kind: "sql", prompt: "For each customer with a paid order, return `customer_id` and the `id` of their largest paid order.", setup: SHOP,
      starter: r`SELECT customer_id, id FROM orders WHERE status = 'paid'`,
      solution: r`SELECT customer_id, id FROM (
  SELECT customer_id, id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY amount DESC, id) AS n
  FROM orders WHERE status = 'paid'
) x WHERE n = 1` },
  interview: [
    { q: "How do you get the top 3 products per category?",
      weak: "ORDER BY and LIMIT 3.",
      strong: "Aggregate to one row per product, rank within category with a window function, then filter rank <= 3 outside. I ask how ties should be treated and pick the function to match.",
      points: ["aggregate then rank", "filter outside", "ties"],
      followups: [["Why not put RANK in WHERE?", "Windows are computed after WHERE, so the value does not exist yet."], ["LIMIT 3 gives what instead?", "Three rows overall, not three per category."]] },
    { q: "Difference between a window function and GROUP BY?",
      weak: "Window functions are newer.",
      strong: "GROUP BY returns one row per group. A window function keeps every row and adds a value computed over its group, so detail and total can sit side by side.",
      points: ["rows kept or collapsed", "an example"] },
  ],
  checked: {"source": "PostgreSQL documentation: window functions", "url": "https://www.postgresql.org/docs/current/functions-window.html", "date": "24 December 2026"},
});
