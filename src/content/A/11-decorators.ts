import { c, r } from '../schema';
export default c({
  title: "Decorators",
  depth: "working",
  level: { da: 0 },
  understand: {
    what: "A decorator is a function that takes a function and returns a replacement, usually a wrapper adding behaviour. `@d` above `def f` means `f = d(f)`.",
    why: "Retries, timing, caching, auth and tool registration are written this way.",
    how: "The wrapper receives `*args, **kwargs`, calls the original and returns its result. `functools.wraps` keeps the name and docstring. A decorator with arguments is one more layer.",
    when: "For cross-cutting behaviour that many functions share.",
    misleads: "A missing `return` in the wrapper makes every decorated function return `None`.",
    code: r`import functools, time

def timed(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            print(fn.__name__, time.perf_counter() - start)
    return wrapper`,
  },
  practice: [{ kind: "python", prompt: "Write `retry(times)`: a decorator that calls the function again on `ConnectionError`, up to `times` attempts in total, then lets the error through. Keep the function name.",
    starter: r`def retry(times):
    pass`,
    solution: r`import functools

def retry(times):
    def decorate(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return fn(*args, **kwargs)
                except ConnectionError:
                    if attempt == times:
                        raise
        return wrapper
    return decorate`,
    tests: r`calls = []
@retry(3)
def flaky():
    calls.append(1)
    if len(calls) < 3:
        raise ConnectionError
    return "ok"
assert flaky() == "ok" and len(calls) == 3 and flaky.__name__ == "flaky"
@retry(2)
def broken():
    raise ConnectionError
try:
    broken()
    raise AssertionError("should raise")
except ConnectionError:
    pass` }],
  interview: [{ q: "Explain what happens when Python sees a decorator with arguments.", weak: "It adds features to the function.",
    strong: "`@retry(3)` first calls `retry(3)`, which returns the real decorator. That decorator is called with the function and returns a wrapper, which is what the name now refers to. The wrapper closes over both the function and the argument.",
    points: ["outer call first", "decorator receives the function", "name rebound to wrapper"] }],
  apply: [["Developer tools", "Log latency of every model call."], ["Cybersecurity", "Check permission before a handler runs."], ["Travel", "Retry a flaky flight search API."]],
  cards: [["`@d` above `def f` is equivalent to what?", "`f = d(f)`."], ["Why use `functools.wraps`?", "To keep the original name and docstring."]],
  more: "Real Python: Primer on decorators.",
});
