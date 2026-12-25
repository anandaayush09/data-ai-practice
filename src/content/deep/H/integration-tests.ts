import { d, r } from '../../schema';
export default d({
  teach: "A **unit test** checks one piece alone. An **integration test** checks that real pieces work **together**: your code with a database, an API with its routes, a producer with its consumer.\n\n### What they catch\nA wrong column name, a missing constraint, a query that works on one database and not another, a field one service renamed. Fakes cannot find these, because the fake agrees with whatever you believe.\n\n### The balance\nMany fast unit tests, fewer integration tests, a few full journeys through the whole system. Slow tests run less often, and tests that fail at random are soon ignored.\n\n### Keep each test independent\nGive every test its own clean data: a fresh database, a transaction that is rolled back, or unique ids. A test that relies on another's rows will fail when run alone or in a different order.\n\n### Use the real engine\nIf production uses PostgreSQL, test against PostgreSQL, usually in a container. A lighter substitute differs in types and constraints.\n\n### External services\nDo not call paid or unreliable services on every run. Use their sandbox, or a recorded or mock server, plus a scheduled **contract test** that checks the real replies still have the shape you expect.\n\n### What to assert\nThe effect that matters: the row that exists, the status returned, the message queued, and also what must **not** happen, such as a second charge.\n\n### Common mistakes\n- One shared database for all tests.\n- Only testing success.\n- Sleeping a fixed time to wait for something.\n- So many end-to-end tests that no one runs them.",
  example: { kind: "python",
      code: r`import sqlite3
def fresh():
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE users(email TEXT UNIQUE NOT NULL)')
    return db
db = fresh()
db.execute('INSERT INTO users VALUES (?)', ('a@x.test',))
try:
    db.execute('INSERT INTO users VALUES (?)', ('a@x.test',))
except sqlite3.IntegrityError as e:
    print('refused:', e)
print('rows here     :', db.execute('SELECT COUNT(*) FROM users').fetchone()[0])
print('rows in fresh :', fresh().execute('SELECT COUNT(*) FROM users').fetchone()[0])`,
      output: "refused: UNIQUE constraint failed: users.email\nrows here     : 1\nrows in fresh : 0",
      steps: ["Each test builds its own database.", "The real constraint refuses a duplicate.", "A fake dictionary would have missed this.", "A new test starts empty."] },
  practice: [
    { kind: "choice", prompt: "Which problem needs an integration test to find?",
      options: ["The code writes to a column that was renamed in the database schema", "A helper function rounds a number the wrong way at the halfway point", "A string is formatted with the day and month the other way round", "A loop stops one item early when it walks through a short list"],
      answer: [0], why: "It only shows when code and database meet." },
    { kind: "python", prompt: "Write `transfer(db, a, b, amount)` so both updates happen or neither does; raise `ValueError` if `a` would go below zero.",
      starter: r`def transfer(db, a, b, amount):
    db.execute('UPDATE acct SET bal = bal - ? WHERE id = ?', (amount, a))
    db.execute('UPDATE acct SET bal = bal + ? WHERE id = ?', (amount, b))`,
      solution: r`def transfer(db, a, b, amount):
    with db:
        cur = db.execute('UPDATE acct SET bal = bal - ? WHERE id = ? AND bal >= ?', (amount, a, amount))
        if cur.rowcount != 1:
            raise ValueError('not enough')
        db.execute('UPDATE acct SET bal = bal + ? WHERE id = ?', (amount, b))`,
      tests: r`import sqlite3
db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE acct(id int, bal int)')
db.executemany('INSERT INTO acct VALUES (?, ?)', [(1, 100), (2, 0)])
db.commit()
transfer(db, 1, 2, 60)
try:
    transfer(db, 1, 2, 60)
    raise AssertionError('should refuse')
except ValueError:
    pass
assert db.execute('SELECT bal FROM acct ORDER BY id').fetchall() == [(40,), (60,)]` },
    { kind: "python", prompt: "Tests fail when run together because they share one database. Fix `make_db`.", bug: true,
      starter: r`import sqlite3
_DB = sqlite3.connect(':memory:')
_DB.execute('CREATE TABLE t(x int)')
def make_db():
    return _DB`,
      solution: r`import sqlite3
def make_db():
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE t(x int)')
    return db`,
      tests: r`a = make_db()
a.execute('INSERT INTO t VALUES (1)')
b = make_db()
assert b.execute('SELECT COUNT(*) FROM t').fetchone()[0] == 0` },
  ],
  held: { kind: "python", prompt: "Write `contract(reply, shape)`: `shape` maps field to type. Return the sorted fields that are missing or of the wrong type; extra fields are allowed.",
      starter: r`def contract(reply, shape):
    return []`,
      solution: r`def contract(reply, shape):
    return sorted(k for k, t in shape.items() if k not in reply or not isinstance(reply[k], t))`,
      tests: r`s = {'id': int, 'status': str}
assert contract({'id': 1, 'status': 'ok', 'extra': 0}, s) == []
assert contract({'id': '1'}, s) == ['id', 'status']` },
  interview: [
    { q: "How do you decide between unit and integration tests?",
      weak: "Only integration tests matter.",
      strong: "Unit tests for logic with many cases, because they are fast and precise. Integration tests for the joins: database, API, queue. A few end-to-end tests for the critical journeys.",
      points: ["logic in unit tests", "boundaries in integration", "few end to end"],
      followups: [["The suite takes twenty minutes.", "Run fast tests on every change and the slow ones in parallel or before merge, and find the slowest few."], ["A test fails one time in ten.", "Treat it as a bug: find the shared state or timing assumption rather than rerunning until green."], ["How do you test against a paid API?", "Sandbox or mock server in the pipeline, with a small scheduled contract check against the real one."]] },
    { q: "Why test against the same database engine as production?",
      weak: "It is not necessary.",
      strong: "Types, constraints, SQL features and locking differ, so a substitute can pass where the real one fails.",
      points: ["behaviour differs", "real constraints"] },
  ],
  checked: {"source": "pytest documentation: fixtures", "url": "https://docs.pytest.org/en/stable/how-to/fixtures.html", "date": "24 December 2026"},
});
