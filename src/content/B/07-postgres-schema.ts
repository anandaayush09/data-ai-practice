import { c, r } from '../schema';
export default c({
  title: "PostgreSQL schema design",
  depth: "working",
  understand: {
    what: "Tables, types, keys and constraints that keep data correct.",
    why: "The database is the last guard against bad data.",
    how: "Primary keys, foreign keys, NOT NULL, UNIQUE and CHECK; normalise to avoid repeating facts; index what you filter and join on.",
    when: "Designing any application store.",
    alternatives: "A document store when the shape varies and is read whole.",
    misleads: "Checking only in application code lets another writer break the rules. Money in floating point drifts.",
    code: r`CREATE TABLE orders(id bigserial PRIMARY KEY,
  user_id int NOT NULL REFERENCES users(id),
  amount numeric(12,2) NOT NULL CHECK (amount > 0));`,
  },
  practice: [
    { kind: "sql", prompt: "The setup keeps one row per enrolment. Show the design works: return `student, courses` (number of courses) using the three tables.",
      setup: "CREATE TABLE students(id int PRIMARY KEY, name text NOT NULL UNIQUE); CREATE TABLE courses(id int PRIMARY KEY, title text NOT NULL); CREATE TABLE enrolments(student_id int REFERENCES students(id), course_id int REFERENCES courses(id), PRIMARY KEY (student_id, course_id)); INSERT INTO students VALUES (1,'Asha'),(2,'Bilal'); INSERT INTO courses VALUES (1,'SQL'),(2,'Python'); INSERT INTO enrolments VALUES (1,1),(1,2),(2,1);",
      starter: "SELECT name AS student, 0 AS courses FROM students",
      solution: "SELECT s.name AS student, COUNT(*) AS courses FROM enrolments e JOIN students s ON s.id = e.student_id GROUP BY s.name" },
    { kind: "choice", prompt: "Which constraint stops the same student enrolling twice in one course?", options: ["A composite primary key on (student_id, course_id)", "A foreign key on student_id that points to the students table", "NOT NULL on course_id"], answer: [0], why: "The pair must be unique." },
  ],
  interview: [{ q: "Design tables for orders and products.", weak: "One table with all the columns.",
    strong: "Users, products, orders and order_items, with foreign keys; the price paid stored on the item because product prices change; numeric for money; indexes on the foreign keys used in joins.",
    points: ["junction table", "historic price", "constraints and indexes"] }],
  apply: [["Education", "Students and courses."], ["Banking", "Accounts and ledger entries."], ["Logistics", "Shipments and stops."]],
  cards: [["How is many-to-many modelled?", "A junction table."], ["Type for money?", "numeric."]],
  more: "PostgreSQL docs: Constraints.",
});
