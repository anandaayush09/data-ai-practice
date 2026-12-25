import { d, r } from '../../schema';
export default d({
  teach: "A decorator is a function that takes a function and returns a replacement. `@log` above `def f` means `f = log(f)`. It runs once, when the function is defined.\n\n### The shape\nThe decorator defines an inner `wrapper(*args, **kwargs)` that does something before or after calling the original, and returns its result. Forgetting to return the result is the commonest bug: the function starts returning `None`.\n\n### Keep identity\nPut `@functools.wraps(func)` on the wrapper. Without it, the name and docstring become the wrapper's, which confuses logs, tests and frameworks.\n\n### With arguments\n`@retry(3)` first calls `retry(3)`, which returns a decorator, which receives the function. That is three nested levels.\n\n### Order\nStacked decorators apply from the bottom up, and the top one runs first at call time.\n\n### Where they help\nLogging, timing, caching (`functools.lru_cache`), retries, permission checks and registering routes or tools.\n\n### Care\nRetry only errors that may succeed on a second try, and only actions that are safe to repeat. A cache on a function with mutable or unhashable arguments fails or returns stale results. For `async` functions the wrapper must be `async` and `await` the call.\n\nTo read an unfamiliar decorator, rewrite the `@` line as an assignment and follow what each call returns. To test one, apply it to a tiny function that records its calls.\n\nA decorator adds behaviour out of sight, so keep it small and predictable. If callers need to vary that behaviour per call, an ordinary function argument is usually clearer than a decorator.\n\n### Common mistakes\nNo `return`, no `wraps`, catching every exception, and hiding important behaviour where readers will not look.",
  example: { kind: "python",
      code: r`import functools

def tag(name):
    def decorate(func):
        print('decorating', func.__name__, 'with', name)
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            print('->', name)
            return func(*args, **kwargs)
        return wrapper
    return decorate

@tag('outer')
@tag('inner')
def greet():
    return 'hello'

print(greet())
print(greet.__name__)`,
      output: "decorating greet with inner\ndecorating greet with outer\n-> outer\n-> inner\nhello\ngreet",
      steps: ["Decoration happens at definition, bottom one first.", "At call time the outer wrapper runs first.", "The result passes back through both.", "`wraps` keeps the name `greet`."] },
  practice: [
    { kind: "choice", prompt: "A decorated function suddenly returns `None`. What is the likely cause?",
      options: ["The wrapper does not return the result of the call", "functools.wraps is missing, so the result is discarded", "The decorator has arguments", "The function is recursive"],
      answer: [0], why: "The wrapper must return what the original returned." },
    { kind: "python", prompt: "Write `count_calls`, a decorator that records the number of calls on `wrapper.calls`, keeping the name and result.",
      starter: r`def count_calls(func):
    return func`,
      solution: r`import functools

def count_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return func(*args, **kwargs)
    wrapper.calls = 0
    return wrapper`,
      tests: r`@count_calls
def add(a, b=1):
    return a + b
assert add(1) == 2 and add(2, b=3) == 5
assert add.calls == 2 and add.__name__ == 'add'` },
    { kind: "python", prompt: "This memoising decorator returns the first answer for every input. Fix it.", bug: true,
      starter: r`def memo(func):
    cache = {}
    def wrapper(*args):
        if func not in cache:
            cache[func] = func(*args)
        return cache[func]
    return wrapper`,
      solution: r`def memo(func):
    cache = {}
    def wrapper(*args):
        if args not in cache:
            cache[args] = func(*args)
        return cache[args]
    return wrapper`,
      tests: r`calls = []
@memo
def square(n):
    calls.append(n)
    return n * n
assert [square(2), square(3), square(2)] == [4, 9, 4]
assert calls == [2, 3]` },
  ],
  held: { kind: "python", prompt: "Write `require(role)`: a decorator factory for functions whose first argument is a user dict; raise `PermissionError` unless `user[\"role\"] == role`.",
      starter: r`def require(role):
    def decorate(func):
        return func
    return decorate`,
      solution: r`import functools

def require(role):
    def decorate(func):
        @functools.wraps(func)
        def wrapper(user, *args, **kwargs):
            if user.get('role') != role:
                raise PermissionError(role)
            return func(user, *args, **kwargs)
        return wrapper
    return decorate`,
      tests: r`@require('admin')
def drop(user, x):
    return x
assert drop({'role': 'admin'}, 1) == 1
try:
    drop({'role': 'guest'}, 1)
    raise AssertionError('should fail')
except PermissionError:
    pass` },
  interview: [
    { q: "Explain what happens when Python sees a decorator with arguments.",
      weak: "The function is run with the arguments.",
      strong: "The outer call runs first and returns a decorator; that decorator receives the function and returns a wrapper, which replaces the name. All of this happens at definition time; the wrapper runs on each call.",
      points: ["three levels", "definition against call time"],
      followups: [["Why functools.wraps?", "It copies the name, docstring and related metadata so tools still see the original."], ["How would you write a retry that is safe?", "Retry only transient errors, limit attempts, wait longer each time with jitter, and only for idempotent operations."], ["Does it work on async functions?", "Only if the wrapper is async and awaits the function; otherwise it returns a coroutine immediately."]] },
    { q: "Name a decorator from the standard library you use.",
      weak: "I write my own.",
      strong: "lru_cache for repeated pure calls, dataclass to generate methods, property and classmethod in classes, and contextmanager to write context managers.",
      points: ["real examples", "what each does"] },
  ],
  checked: {"source": "Python documentation: Glossary: decorator", "url": "https://docs.python.org/3/glossary.html", "date": "24 December 2026"},
});
