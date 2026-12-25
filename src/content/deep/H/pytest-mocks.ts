import { d, r } from '../../schema';
export default d({
  teach: "A test runs a piece of your code and checks the result. **pytest** finds functions named `test_...` and reports each failed `assert` with the values involved.\n\n### Shape of a test\n**Arrange** the inputs, **act** by calling the function, **assert** on what came back or changed. One behaviour per test, with a name that says it: `test_refund_above_limit_is_refused`.\n\n### Useful features\n- **Fixtures** build what tests need, such as a temporary database, and clean up after `yield`.\n- **Parametrize** runs one test over many inputs, including boundaries and empty values.\n- **monkeypatch** replaces an attribute or environment variable for one test and restores it.\n\n### Fakes and mocks\nSlow, costly or unpredictable things, such as a model, a payment gateway or the clock, should be **passed in**, so a test can supply a stand-in. A **mock** also records how it was called. Make it return the bad cases too: a timeout, an error, malformed text.\n\n### What to test\nYour decisions: parsing, limits, retries, permissions, what happens on failure. Not the library, and not the exact wording a model produces, which belongs in evaluations.\n\n### Trust\nA test that has never failed may check nothing. Break the code once and watch it fail. Tests must not depend on each other or on their order.\n\n### In an interview\nGive one example of a failure your tests caught, or name the three cases you would write first: the normal path, a boundary and a dependency failing.\n\n### Common mistakes\n- Asserting only that a mock was called.\n- Calling real services in unit tests.\n- Shared state between tests.\n- Testing the happy path and nothing else.",
  example: { kind: "python",
      code: r`from unittest.mock import Mock
def answer(question, llm):
    try:
        return llm.complete(question)
    except TimeoutError:
        return 'Please try again shortly.'
ok = Mock(); ok.complete.return_value = 'Yes, 20 days.'
slow = Mock(); slow.complete.side_effect = TimeoutError
print(answer('Leave days?', ok))
print(answer('Leave days?', slow))
print('called with:', ok.complete.call_args.args)`,
      output: "Yes, 20 days.\nPlease try again shortly.\ncalled with: ('Leave days?',)",
      steps: ["The model client is passed in, so it can be faked.", "One fake returns a fixed reply.", "The other raises, to test the failure path.", "The mock records what it was asked."] },
  practice: [
    { kind: "choice", prompt: "Which makes the most reliable unit test of code that calls a model?",
      options: ["Pass in a fake client that returns fixed replies and raises errors", "Call the real model and compare its wording with a saved sentence", "Skip testing that code, since the model's replies can always differ", "Run it by hand before each release and read through what it returns"],
      answer: [0], why: "Control the dependency and test your own logic." },
    { kind: "python", prompt: "Write `greeting(clock)`: `clock()` returns the hour. Return `\"morning\"` below 12, `\"afternoon\"` below 17, else `\"evening\"`.",
      starter: r`def greeting(clock):
    return 'morning'`,
      solution: r`def greeting(clock):
    h = clock()
    if h < 12:
        return 'morning'
    return 'afternoon' if h < 17 else 'evening'`,
      tests: r`for hour, word in [(0, 'morning'), (11, 'morning'), (12, 'afternoon'), (16, 'afternoon'), (17, 'evening')]:
    assert greeting(lambda: hour) == word` },
    { kind: "python", prompt: "The second test sees items left by the first. Fix `add`.", bug: true,
      starter: r`def add(item, basket=[]):
    basket.append(item)
    return basket`,
      solution: r`def add(item, basket=None):
    basket = [] if basket is None else basket
    basket.append(item)
    return basket`,
      tests: r`assert add('pen') == ['pen']
assert add('ink') == ['ink']
mine = ['a']
assert add('b', mine) == ['a', 'b']` },
  ],
  held: { kind: "python", prompt: "Write `classify(text, llm, labels)`: return `llm(text)` lowercased and stripped if it is one of `labels`; otherwise, or if it raises, return `\"other\"`.",
      starter: r`def classify(text, llm, labels):
    return llm(text)`,
      solution: r`def classify(text, llm, labels):
    try:
        out = llm(text).strip().lower()
    except Exception:
        return 'other'
    return out if out in labels else 'other'`,
      tests: r`L = {'spam', 'ok'}
assert classify('x', lambda t: ' Spam ', L) == 'spam'
assert classify('x', lambda t: 'maybe', L) == 'other'
def boom(t):
    raise TimeoutError
assert classify('x', boom, L) == 'other'` },
  interview: [
    { q: "Your tests pass but the feature fails in production. Why might that be?",
      weak: "Production is different, so nothing can be done.",
      strong: "The fakes do not match the real interface or data, the failing path was never tested, configuration differs, or load and timing matter. I reproduce it as a test, then add a small integration or contract test where the fake drifted.",
      points: ["fakes drifted from reality", "untested path or config", "add the case as a test"],
      followups: [["How do you catch a changed API reply?", "A contract test that runs against the real service or its schema on a schedule."], ["The bug appears only with many users.", "That needs a load or concurrency test; unit tests will not show a race."], ["How much coverage is enough?", "Cover the decisions and failures that matter; a percentage alone says little about whether assertions check anything."]] },
    { q: "What is the difference between a fake and a mock?",
      weak: "They are two words for one thing.",
      strong: "A fake is a simple working stand-in, such as an in-memory store. A mock is scripted with replies and records calls so the test can check them.",
      points: ["fake works simply", "mock scripts and records"] },
  ],
  checked: {"source": "pytest documentation: fixtures and monkeypatch", "url": "https://docs.pytest.org/en/stable/how-to/monkeypatch.html", "date": "24 December 2026"},
});
