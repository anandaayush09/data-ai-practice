import { c, r } from '../schema';
export default c({
  title: "Integration tests",
  depth: "working",
  understand: {
    what: "Tests of several parts working together, such as an API with a real database.",
    why: "Units can pass while the joins between them fail.",
    how: "Start the real dependency or a faithful one, set up data, call the public interface, check the effect, clean up.",
    when: "For each important path.",
    misleads: "Shared leftover data makes tests pass or fail by order.",
  },
  practice: [
    { kind: "python", prompt: "The test builds a fresh SQLite database. Write `add_user(db, email)` returning the new id, or `None` if the email exists. Let the database enforce it.", 
      starter: r`import sqlite3
def add_user(db, email):
    return db.execute("INSERT INTO users(email) VALUES (?)", (email,)).lastrowid`,
      solution: r`import sqlite3
def add_user(db, email):
    try:
        return db.execute("INSERT INTO users(email) VALUES (?)", (email,)).lastrowid
    except sqlite3.IntegrityError:
        return None`,
      tests: r`db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users(id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL)")
assert add_user(db, "a@x") == 1
assert add_user(db, "a@x") is None
assert db.execute("SELECT count(*) FROM users").fetchone()[0] == 1` },
  ],
  interview: [{ q: "Unit or integration tests?", weak: "Only unit tests are needed.",
    strong: "Many fast unit tests for logic and fewer integration tests for the real joins: queries, serialisation, auth. Each creates its own data.",
    points: ["different purposes", "isolation"] }],
  apply: [["E-commerce", "Order API with its database."], ["Healthcare", "Record access rules."], ["Logistics", "Queue and worker together."]],
  cards: [["What does an integration test catch?", "Wrong queries, schemas and configuration."], ["How to avoid order dependence?", "Fresh data for each test."]],
});
