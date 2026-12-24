import { d, r } from '../../schema';
export default d({
  teach: "A test is a runnable claim about behaviour. Its value is that it fails when the behaviour breaks.\n\n### pytest basics\nFiles named `test_*.py`, functions named `test_*`, plain `assert`. pytest shows the values when an assert fails. `pytest.raises(ValueError)` checks errors. `@pytest.mark.parametrize` runs one test with many inputs.\n\n### Fixtures\nA fixture is a function that prepares what a test needs. A test asks for it by parameter name. Code after `yield` cleans up. `tmp_path` gives a temporary folder; `monkeypatch` changes settings or functions for one test.\n\n### What to test\nThe normal case, the edges (empty, one, boundary values, missing data) and the failures you expect. Every fixed bug earns a test.\n\n### Fakes and mocks\nReplace slow, costly or unpredictable things: networks, clocks, models, payments. The easiest design **passes the dependency in**, so a test passes a small fake. `unittest.mock` can record calls. Patch the name where it is **used**, not where it is defined.\n\nToo much mocking tests your mocks. Keep a few integration tests against the real database.\n\n### Code that calls a model\nUnit test your parsing, retries and tools with a fake model. Judge answer quality separately, with an evaluation set.\n\nWrite the test name as a sentence about behaviour, such as `test_refund_is_rejected_after_30_days`. A failure then explains itself. Arrange the inputs, act once and check the result, keeping each test about one rule.\n\n### Common mistakes\nTests that depend on order or today's date, asserting nothing, comparing floats exactly, and one huge test that says only \"something broke\".",
  example: { kind: "python",
      code: r`def classify(llm, text):
    reply = llm(text).strip().lower()
    return reply if reply in ('spam', 'ok') else 'unknown'

seen = []
def fake(reply):
    def llm(prompt):
        seen.append(prompt)
        return reply
    return llm

cases = [(' SPAM\n', 'spam'), ('ok', 'ok'), ('I think it is fine', 'unknown'), ('', 'unknown')]
for reply, expected in cases:
    got = classify(fake(reply), 'hello')
    print(repr(reply), '->', got, 'PASS' if got == expected else 'FAIL')
print(len(seen), seen[0])`,
      output: "' SPAM\\n' -> spam PASS\n'ok' -> ok PASS\n'I think it is fine' -> unknown PASS\n'' -> unknown PASS\n4 hello",
      steps: ["The function takes the model as an argument, so a test can pass a fake.", "Each case is one row: reply and expected label, as `parametrize` would do.", "Messy and empty replies are tested as carefully as good ones.", "The fake also records what it was asked."] },
  practice: [
    { kind: "choice", prompt: "`app.py` does `from client import send` and you want to stop real sending in a test. What do you patch?",
      options: ["app.send", "client.send", "builtins.send", "Nothing, tests may send"],
      answer: [0], why: "app holds its own name for the function, so patch where it is used." },
    { kind: "python", prompt: "Write `expires_in(expiry, now)` returning whole days left (0 if past), taking `now` as a parameter so tests can control it.", bug: true,
      starter: r`from datetime import date

def expires_in(expiry, now):
    return (expiry - date.today()).days`,
      solution: r`def expires_in(expiry, now):
    return max(0, (expiry - now).days)`,
      tests: r`from datetime import date
assert expires_in(date(2030, 1, 10), date(2030, 1, 3)) == 7
assert expires_in(date(2030, 1, 1), date(2030, 1, 3)) == 0` },
    { kind: "python", prompt: "Write `check(fn, cases)`: `cases` is a list of `(args, expected)`. Return the indices that fail, counting a raised exception as a failure; `expected` may be an exception class that must be raised.",
      starter: r`def check(fn, cases):
    return [i for i, (a, e) in enumerate(cases) if fn(*a) != e]`,
      solution: r`def check(fn, cases):
    failed = []
    for i, (args, expected) in enumerate(cases):
        wants_error = isinstance(expected, type) and issubclass(expected, Exception)
        try:
            got = fn(*args)
            ok = not wants_error and got == expected
        except Exception as e:
            ok = wants_error and isinstance(e, expected)
        if not ok:
            failed.append(i)
    return failed`,
      tests: r`def div(a, b):
    return a / b
cases = [((6, 3), 2), ((1, 0), ZeroDivisionError), ((1, 1), 9), ((1, 0), 5), ((4, 2), ValueError)]
assert check(div, cases) == [2, 3, 4]` },
  ],
  held: { kind: "python", prompt: "Write `FakeStore` with `get(key)` and `put(key, value)` that also records calls in `self.calls` as tuples like `(\"put\", key)`.",
      starter: r`class FakeStore:
    pass`,
      solution: r`class FakeStore:
    def __init__(self):
        self.data, self.calls = {}, []
    def get(self, key):
        self.calls.append(('get', key))
        return self.data.get(key)
    def put(self, key, value):
        self.calls.append(('put', key))
        self.data[key] = value`,
      tests: r`s = FakeStore()
assert s.get('a') is None
s.put('a', 1)
assert s.get('a') == 1
assert s.calls == [('get', 'a'), ('put', 'a'), ('get', 'a')]` },
  interview: [
    { q: "How do you test an application whose output depends on an LLM?",
      weak: "You cannot, outputs vary.",
      strong: "I split it. Deterministic code, parsing, tool calls, retries and permissions, is unit tested with a fake model. Answer quality is measured on an evaluation set with code checks and graders, run on changes, with thresholds.",
      points: ["fake for logic", "evaluation set for quality", "thresholds"],
      followups: [["What makes a test flaky and what do you do?", "Time, order, network or randomness; inject them or fix the seed, and never just rerun until green."], ["Mock or real database?", "Fakes for unit tests, a real database for a few integration tests where the SQL matters."], ["How much coverage is enough?", "Coverage shows what ran, not what was checked; I make sure risky paths have meaningful assertions."]] },
    { q: "What is a fixture?",
      weak: "Test data in a file.",
      strong: "A function that sets up and tears down what a test needs, injected by parameter name and reusable across tests.",
      points: ["setup and teardown", "injected"] },
  ],
  checked: {"source": "pytest documentation: How to use fixtures", "url": "https://docs.pytest.org/en/stable/how-to/fixtures.html", "date": "24 December 2026"},
});
