import { d, r } from '../../schema';
export default d({
  teach: "`with` guarantees that cleanup happens, whether the block ends normally, returns early or raises.\n\n### What it does\n`with open(path) as f:` calls the object's `__enter__` to get `f`, runs the block, then always calls `__exit__`, which closes the file. You cannot forget it.\n\n### Writing one\nThe short way uses `contextlib.contextmanager` on a generator with one `yield`. Code before the `yield` is setup, the yielded value goes to `as`, and code after is cleanup. Wrap the `yield` in `try` and `finally`, or an exception in the block skips the cleanup.\n\nThe class way defines `__enter__` and `__exit__(exc_type, exc, tb)`. Returning `True` from `__exit__` **swallows** the exception, which is rarely what you want.\n\n### Typical uses\nFiles, database transactions that commit on success and roll back on error, locks, temporary settings, timers and temporary directories.\n\n### Several at once\n`with open(a) as x, open(b) as y:` closes them in reverse order.\n\n### Async\nNetwork clients and sessions often need `async with`, which awaits setup and cleanup.\n\n### Note\nA file's context manager closes it. A `sqlite3` connection used with `with` manages the **transaction** and does not close the connection. Read what each one actually does.\n\nThink of it whenever two actions must come in a pair: open and close, acquire and release, begin and commit, set and restore. If you find yourself writing `try` and `finally` for the same pair in several places, that is the signal to write one context manager and use it everywhere. `contextlib.suppress` exists for the rare case where ignoring one named error is the intent.\n\n### Common mistakes\nNo `try` around `yield`, returning `True` by accident, and using the resource after the block has closed it.",
  example: { kind: "python",
      code: r`from contextlib import contextmanager

@contextmanager
def step(name):
    print('start', name)
    try:
        yield name.upper()
    finally:
        print('end', name)

with step('load') as value:
    print('doing', value)

try:
    with step('save'):
        raise ValueError('disk full')
except ValueError as e:
    print('caught', e)`,
      output: "start load\ndoing LOAD\nend load\nstart save\nend save\ncaught disk full",
      steps: ["Setup runs before the block and the yielded value is bound to `value`.", "Cleanup runs after a normal block.", "It also runs when the block raises.", "The error still reaches the caller, because nothing swallowed it."] },
  practice: [
    { kind: "choice", prompt: "What happens if `__exit__` returns True?",
      options: ["The exception raised in the block is suppressed", "The block inside the with statement is run a second time", "The resource stays open", "Nothing changes"],
      answer: [0], why: "Use that only when swallowing the error is intended." },
    { kind: "python", prompt: "Write a context manager `transaction(store)` for a dict: changes made in the block stay, but if it raises, the dict is restored and the error continues.",
      starter: r`from contextlib import contextmanager

@contextmanager
def transaction(store):
    yield store`,
      solution: r`from contextlib import contextmanager

@contextmanager
def transaction(store):
    before = dict(store)
    try:
        yield store
    except Exception:
        store.clear()
        store.update(before)
        raise`,
      tests: r`s = {'a': 1}
with transaction(s):
    s['b'] = 2
assert s == {'a': 1, 'b': 2}
try:
    with transaction(s):
        s['a'] = 99
        raise KeyError('x')
except KeyError:
    pass
else:
    raise AssertionError('error was swallowed')
assert s == {'a': 1, 'b': 2}` },
    { kind: "python", prompt: "This lock is never released when the block fails. Fix it.", bug: true,
      starter: r`from contextlib import contextmanager

@contextmanager
def locked(state):
    state['locked'] = True
    yield
    state['locked'] = False`,
      solution: r`from contextlib import contextmanager

@contextmanager
def locked(state):
    state['locked'] = True
    try:
        yield
    finally:
        state['locked'] = False`,
      tests: r`s = {}
try:
    with locked(s):
        raise ValueError
except ValueError:
    pass
assert s['locked'] is False` },
  ],
  held: { kind: "python", prompt: "Write a class `Recorder` usable with `with`: it appends \"in\" on entry and \"out\" on exit to `self.events`, and does not swallow errors.",
      starter: r`class Recorder:
    def __init__(self):
        self.events = []`,
      solution: r`class Recorder:
    def __init__(self):
        self.events = []
    def __enter__(self):
        self.events.append('in')
        return self
    def __exit__(self, exc_type, exc, tb):
        self.events.append('out')
        return False`,
      tests: r`r = Recorder()
try:
    with r:
        raise ValueError
except ValueError:
    pass
assert r.events == ['in', 'out']` },
  interview: [
    { q: "Why use `with` rather than calling `close()` yourself?",
      weak: "It is shorter.",
      strong: "It guarantees cleanup on every exit path, including exceptions and early returns, and keeps setup and cleanup together. A manual close is skipped when an earlier line raises.",
      points: ["all exit paths", "exceptions"],
      followups: [["How do you write your own?", "A generator with contextmanager and try/finally around the yield, or a class with __enter__ and __exit__."], ["Should it suppress errors?", "Normally not; suppressing hides failures."], ["What about async resources?", "async with, using __aenter__ and __aexit__."]] },
    { q: "Give a use beyond files.",
      weak: "There is none.",
      strong: "A database transaction that commits or rolls back, holding a lock, or setting a temporary configuration in a test.",
      points: ["transaction or lock", "restore state"] },
  ],
  checked: {"source": "Python documentation: contextlib", "url": "https://docs.python.org/3/library/contextlib.html", "date": "24 December 2026"},
});
