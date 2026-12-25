import { d, r } from '../../schema';
export default d({
  teach: "Good error handling says what can go wrong, what to do about it, and leaves a trail.\n\n### Exceptions\nCatch the specific ones you can handle. A bare `except:` also catches `KeyboardInterrupt`; `except Exception` hides bugs unless you log and re-raise. `else` runs when nothing was raised; `finally` always runs. Keep the `try` block small.\n\nRe-raise with `raise` to keep the traceback. `raise NewError(...) from e` adds meaning and keeps the cause. Define your own exception for a failure callers should treat differently.\n\n### Retrying\nRetry transient problems such as timeouts, not wrong input. Limit attempts and wait longer each time.\n\n### Logging\nUse `logging`, not `print`: levels, timestamps and destinations. `log.exception(...)` inside `except` records the traceback. Include identifiers such as the order id, never passwords, tokens or personal data.\n\n### Debugging\nReproduce it, read the **last** lines of the traceback first, form a guess, check it with the smallest experiment, fix the cause and add a test. `breakpoint()` stops and lets you inspect.\n\n### Silent failures\nThe worst jobs succeed with wrong data. Count rows in and out, check totals and fail loudly when they do not agree.\n\nDecide where each error is handled. Low-level code usually raises with detail; the layer that knows the business meaning decides whether to retry, skip, or stop; and the top level logs once and returns a safe message. Logging the same failure at every layer makes the real cause hard to find, and showing a traceback to a user can leak internal details.\n\n### Common mistakes\n`except: pass`, logging the error and continuing with half a result, and an error message without the value that caused it.",
  example: { kind: "python",
      code: r`import logging, sys
logging.basicConfig(stream=sys.stdout, format='%(levelname)s %(message)s', force=True)
log = logging.getLogger('job')

def load(rows):
    good, bad = [], 0
    for i, raw in enumerate(rows):
        try:
            good.append(float(raw))
        except ValueError:
            bad += 1
            log.warning('row %d not a number: %r', i, raw)
    if bad > len(rows) / 2:
        raise RuntimeError(f'{bad} of {len(rows)} rows bad')
    return sum(good), bad

print(load(['5', 'x', '7']))
try:
    load(['x', 'y', '1'])
except RuntimeError as e:
    print('job failed:', e)`,
      output: "WARNING row 1 not a number: 'x'\n(12.0, 1)\nWARNING row 0 not a number: 'x'\nWARNING row 1 not a number: 'y'\njob failed: 2 of 3 rows bad",
      steps: ["Only the expected error is caught, around one line.", "Each bad row is logged with its position and value.", "A few bad rows are tolerated and counted.", "Too many make the whole job fail, so it cannot report success with most data missing."] },
  practice: [
    { kind: "choice", prompt: "Which is best when a payment call raises a timeout?",
      options: ["Retry a few times with growing waits, using the same idempotency key", "Retry forever", "Catch every exception, log nothing and report the payment as successful", "Ignore it"],
      answer: [0], why: "The same key stops a repeated charge, and the limit stops endless retries." },
    { kind: "python", prompt: "Write `parse_age(text)` that returns an int from 0 to 120, raising your own `InvalidAge` (a `ValueError`) with the original error chained for non-numbers.",
      starter: r`class InvalidAge(ValueError):
    pass

def parse_age(text):
    return int(text)`,
      solution: r`class InvalidAge(ValueError):
    pass

def parse_age(text):
    try:
        age = int(text)
    except ValueError as e:
        raise InvalidAge(f'not a number: {text!r}') from e
    if not 0 <= age <= 120:
        raise InvalidAge(f'out of range: {age}')
    return age`,
      tests: r`assert parse_age('41') == 41
for bad in ('x', '-1', '200'):
    try:
        parse_age(bad)
        raise AssertionError('should fail')
    except InvalidAge as e:
        if bad == 'x':
            assert isinstance(e.__cause__, ValueError)` },
    { kind: "python", prompt: "`total_price(items, prices)` hides unknown items by returning a smaller total. Make it raise `KeyError` naming all missing items.", bug: true,
      starter: r`def total_price(items, prices):
    total = 0
    for item in items:
        try:
            total += prices[item]
        except KeyError:
            pass
    return total`,
      solution: r`def total_price(items, prices):
    missing = [i for i in items if i not in prices]
    if missing:
        raise KeyError(f'unknown items: {missing}')
    return sum(prices[i] for i in items)`,
      tests: r`assert total_price(['a', 'a'], {'a': 2}) == 4
try:
    total_price(['a', 'z', 'q'], {'a': 2})
    raise AssertionError('should fail')
except KeyError as e:
    assert 'z' in str(e) and 'q' in str(e)` },
  ],
  held: { kind: "python", prompt: "Write `retry(fn, attempts)`: call `fn()`, retrying only on `TimeoutError`; after the last attempt let it raise.",
      starter: r`def retry(fn, attempts):
    return fn()`,
      solution: r`def retry(fn, attempts):
    for i in range(attempts):
        try:
            return fn()
        except TimeoutError:
            if i == attempts - 1:
                raise`,
      tests: r`n = []
def flaky():
    n.append(1)
    if len(n) < 3:
        raise TimeoutError
    return 'ok'
assert retry(flaky, 3) == 'ok'
def wrong():
    n.append(1)
    raise ValueError
n.clear()
try:
    retry(wrong, 3)
except ValueError:
    pass
assert len(n) == 1` },
  interview: [
    { q: "A nightly job reports success but the numbers are wrong. How do you investigate?",
      weak: "Rerun it.",
      strong: "Find the first place the numbers diverge: compare row counts and totals at each step with the source, check logs for swallowed errors, look at what changed in data or code, reproduce on one day, then fix and add a check that would have failed the job.",
      points: ["reconcile step by step", "swallowed errors", "add a failing check"],
      followups: [["There are no logs.", "Add counts and identifiers at each step and rerun for the affected day."], ["How do you stop it recurring?", "Validation that fails the run, an alert and a test with the bad input."], ["What do you tell users of the numbers?", "What is affected, since when, and when the correction will be ready."]] },
    { q: "Why not catch every exception?",
      weak: "It is fine if you log.",
      strong: "It hides programming errors and leaves the program in an unknown state. I catch what I can handle and let the rest stop the run with a traceback.",
      points: ["hides bugs", "handle specific"] },
  ],
  checked: {"source": "Python documentation: Logging HOWTO", "url": "https://docs.python.org/3/howto/logging.html", "date": "24 December 2026"},
});
