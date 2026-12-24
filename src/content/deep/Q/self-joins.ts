import { d, r } from '../../schema';
import { LOGINS, SHOP, STAFF } from '../../data';
export default d({
  teach: "A self-join uses one table twice under two names. It answers questions that compare a row with another row of the same kind.\n\n### Typical cases\n- Hierarchies: an employee and their manager.\n- Sequences: a purchase this month and one next month.\n- Pairs: two products bought in the same order.\n- Changes: a price now and before.\n\n### Writing the condition\nGive each copy a name that says its role, such as `e` and `m`, or `this_month` and `next_month`. The `ON` condition states the relationship: `m.id = e.manager_id`, or `b.month = a.month + interval '1 month'`.\n\n### Avoiding duplicate pairs\nWhen pairing items, `a.product <> b.product` returns each pair twice, once in each order. `a.product < b.product` returns it once and also removes self-pairs.\n\n### Consecutive periods\nFirst reduce to one row per customer per month with `DISTINCT`. Then join month `m` to month `m + 1`. Without the first step, a customer with three orders in March and two in April produces six rows. Adding an interval works across years; comparing month numbers does not, because December is 12 and January is 1.\n\n### Window functions as an alternative\n`LAG` compares a row with the previous row, not the previous calendar month. If a month is missing, the previous row is older than you think. Either check the gap explicitly or use a join on the date, which cannot match the wrong period.\n\n### Cost\nA self-join on an inequality, such as every earlier row, grows with the square of the group size. For running figures a window function is far cheaper.\n\n### Reading your own query\nSay the relationship in a sentence before writing it: \"for each order, the same customer's order in the following month\".",
  example: { kind: "sql", setup: SHOP,
      code: r`SELECT a.order_id, a.product AS first_item, b.product AS second_item
FROM items a
JOIN items b ON b.order_id = a.order_id AND a.product < b.product
ORDER BY a.order_id, first_item;`,
      output: "order_id | first_item | second_item\n107 | bag | pen",
      steps: ["The table is joined to itself on the same order.", "`a.product < b.product` keeps each pair once and drops an item paired with itself.", "Only orders with two different products appear."] },
  practice: [
    { kind: "sql", prompt: "Return `employee` and `manager` names for everyone who has a manager.", setup: STAFF,
      starter: r`SELECT name AS employee, name AS manager FROM employees`,
      solution: r`SELECT e.name AS employee, m.name AS manager FROM employees e JOIN employees m ON m.id = e.manager_id` },
    { kind: "sql", prompt: "Return the `name` of employees who earn at least three quarters of what their manager earns.", setup: STAFF,
      starter: r`SELECT name FROM employees WHERE salary > 150`,
      solution: r`SELECT e.name FROM employees e JOIN employees m ON m.id = e.manager_id WHERE e.salary * 4 >= m.salary * 3` },
    { kind: "sql", prompt: "This should list pairs of employees in the same department, once each, as `a` and `b`. It returns every pair twice and people paired with themselves.", setup: STAFF, bug: true,
      starter: r`SELECT x.name AS a, y.name AS b
FROM employees x JOIN employees y ON y.dept_id = x.dept_id`,
      solution: r`SELECT x.name AS a, y.name AS b
FROM employees x JOIN employees y ON y.dept_id = x.dept_id AND x.id < y.id` },
  ],
  held: { kind: "sql", prompt: "Return each `user_id` who logged in on two days in a row, once each.", setup: LOGINS,
      starter: r`SELECT DISTINCT user_id FROM logins`,
      solution: r`SELECT DISTINCT a.user_id FROM logins a JOIN logins b ON b.user_id = a.user_id AND b.day = a.day + 1` },
  interview: [
    { q: "Find customers who ordered in two consecutive months.",
      weak: "Count their distinct months and keep those with two.",
      strong: "Reduce to distinct customer and month, then join each month to the next with an interval, and return distinct customers. Counting two months would accept January and March.",
      points: ["dedupe to month", "join to next month", "two months is not consecutive"],
      followups: [["How would you extend it to three in a row?", "Join a third copy, or use the gaps-and-islands method for any length."], ["Why add an interval, not 1 to the month number?", "It works across the year end."]] },
    { q: "When would you choose LAG over a self-join?",
      weak: "LAG is always better.",
      strong: "LAG is simpler and cheaper for the previous row. A join is safer when I need the previous calendar period and periods can be missing.",
      points: ["row against period", "missing periods"] },
  ],
  checked: {"source": "PostgreSQL documentation: table expressions", "url": "https://www.postgresql.org/docs/current/queries-table-expressions.html", "date": "24 December 2026"},
});
