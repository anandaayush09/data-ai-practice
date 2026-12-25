import { d, r } from '../../schema';
export default d({
  teach: "A **schema** states what data exists and which rows are allowed. Rules written into the database hold for every program that writes to it.\n\n### Keys and constraints\n- A **primary key** identifies each row.\n- A **foreign key** makes a reference point to a row that exists.\n- `UNIQUE`, `NOT NULL` and `CHECK` stop duplicates, gaps and impossible values.\n\n### Normalise first\nStore each fact once. A customer's city belongs in the customer table, not copied into every order. Copy on purpose when you need the value **as it was**: the price paid must be saved on the order line, because the product price will change.\n\n### Types\n`numeric` for money, never floating point. `timestamptz` for moments. `text` for strings. A `jsonb` column suits truly varying attributes, not fields you filter and join on every day.\n\n### Indexes\nIndex what you filter and join on. Primary keys and unique constraints are indexed automatically; **foreign key columns are not**. In a two-column index, the order matters: it helps queries on the first column. Each index slows writes.\n\n### Change safely\nUse migration scripts, add columns before using them and remove them only after nothing reads them.\n\n### In an interview\nStart with the questions the system must answer, then name the entities and how many of one relate to another: one customer has many orders, one order has many lines. Write the tables with keys, say which rules are constraints, and then name the two or three indexes your main queries need. Mention what you would change if the data grew a hundred times.\n\n### Common mistakes\n- Lists stored as comma-separated text.\n- Prices read from the product at report time.\n- No constraints, with all rules in application code.\n- An index on every column.",
  example: { kind: "sql", setup: r`CREATE TABLE products(id int PRIMARY KEY, name text, price numeric);
CREATE TABLE order_lines(order_id int, product_id int REFERENCES products(id), qty int CHECK (qty > 0), unit_price numeric NOT NULL);
INSERT INTO products VALUES (1,'pen',25);
INSERT INTO order_lines VALUES (101,1,4,20);`,
      code: r`SELECT o.order_id, o.qty * o.unit_price AS paid, o.qty * p.price AS at_todays_price
FROM order_lines o JOIN products p ON p.id = o.product_id;`,
      output: "order_id | paid | at_todays_price\n101 | 80 | 100",
      steps: ["The line keeps the price at the time of the order.", "The product price has since risen from 20 to 25.", "The stored price gives what was really paid.", "Using today's price would overstate past sales."] },
  practice: [
    { kind: "choice", prompt: "Which type should an amount of money use?",
      options: ["numeric, which keeps decimal values exactly as they were entered", "real, which is compact and fast for the database to add up", "text, so that the currency sign can be stored with the number", "integer of rupees, so that paise are rounded away when saving"],
      answer: [0], why: "Floating point cannot hold many decimals exactly." },
    { kind: "sql", prompt: "Return each `order_id` with its `total` from the order lines, ordered by id.", setup: r`CREATE TABLE order_lines(order_id int, qty int, unit_price numeric);
INSERT INTO order_lines VALUES (1,2,10),(1,1,5),(2,3,7);`, ordered: true,
      starter: r`SELECT order_id, unit_price AS total FROM order_lines ORDER BY order_id;`,
      solution: r`SELECT order_id, SUM(qty * unit_price) AS total FROM order_lines GROUP BY order_id ORDER BY order_id;` },
    { kind: "sql", prompt: "This revenue report changed when a price was updated. Fix it to use the price paid.", setup: r`CREATE TABLE products(id int, price numeric);
CREATE TABLE lines(product_id int, qty int, unit_price numeric);
INSERT INTO products VALUES (1,30),(2,8);
INSERT INTO lines VALUES (1,2,20),(2,5,8),(1,1,25);`, bug: true,
      starter: r`SELECT SUM(l.qty * p.price) AS revenue
FROM lines l JOIN products p ON p.id = l.product_id;`,
      solution: r`SELECT SUM(qty * unit_price) AS revenue FROM lines;` },
  ],
  held: { kind: "sql", prompt: "Return the `name` of customers who have never ordered, ordered by name.", setup: r`CREATE TABLE customers(id int PRIMARY KEY, name text);
CREATE TABLE orders(id int, customer_id int);
INSERT INTO customers VALUES (1,'Ravi'),(2,'Asha'),(3,'Meena');
INSERT INTO orders VALUES (10,1),(11,1);`, ordered: true,
      starter: r`SELECT name FROM customers ORDER BY name;`,
      solution: r`SELECT c.name FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)
ORDER BY c.name;` },
  interview: [
    { q: "Design tables for customers, products and orders.",
      weak: "One big table with everything.",
      strong: "Customers, products, orders with a customer foreign key, and order lines with order and product keys, quantity and the unit price at purchase. Constraints on quantity, indexes on the foreign keys.",
      points: ["orders and order lines", "price stored on the line", "keys, constraints and indexes"],
      followups: [["A product is discontinued.", "Mark it inactive rather than delete it, so old orders still refer to it."], ["The orders list for one customer is slow.", "Index orders on customer id and created date together, and check the plan."], ["Stock must never go below zero.", "Update with a condition or lock the row in a transaction, and add a check constraint as a backstop."]] },
    { q: "When do you denormalise?",
      weak: "Always, joins are slow.",
      strong: "When a measured read path needs it or history must be frozen, knowing I must now keep the copies correct. I try indexes and views first.",
      points: ["measured need or history", "cost of keeping copies correct"] },
  ],
  checked: {"source": "PostgreSQL documentation: Constraints", "url": "https://www.postgresql.org/docs/current/ddl-constraints.html", "date": "24 December 2026"},
});
