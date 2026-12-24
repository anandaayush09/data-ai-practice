import { c, r } from '../schema';
export default c({
  title: "Context managers",
  depth: "working",
  level: { da: 0 },
  understand: {
    what: "`with` runs set-up, then your block, then clean-up, even if the block raises.",
    why: "Files, database connections, locks and HTTP clients must be released.",
    how: "Implement `__enter__` and `__exit__`, or write a generator with `@contextlib.contextmanager` and clean up in `finally`.",
    when: "Whenever something opened must be closed, or a change must be undone.",
    misleads: "Returning `True` from `__exit__` hides the exception, so failures look like success.",
    code: r`from contextlib import contextmanager

@contextmanager
def transaction(log):
    log.append("begin")
    try:
        yield
        log.append("commit")
    except Exception:
        log.append("rollback")
        raise`,
  },
  practice: [{ kind: "python", prompt: "Write the context manager `override(d, key, value)` that sets `d[key]` inside the block and restores the old state afterwards, including removing a key that did not exist.",
    starter: r`from contextlib import contextmanager

@contextmanager
def override(d, key, value):
    d[key] = value
    yield`,
    solution: r`from contextlib import contextmanager

@contextmanager
def override(d, key, value):
    had, old = key in d, d.get(key)
    d[key] = value
    try:
        yield
    finally:
        if had:
            d[key] = old
        else:
            d.pop(key, None)`,
    tests: r`cfg = {"model": "a"}
with override(cfg, "model", "b"):
    assert cfg["model"] == "b"
assert cfg == {"model": "a"}
try:
    with override(cfg, "debug", True):
        raise RuntimeError
except RuntimeError:
    pass
assert cfg == {"model": "a"}` }],
  interview: [{ q: "Why use `with` rather than calling `close()` yourself?", weak: "It is shorter.",
    strong: "Because clean-up runs even when an exception or early return leaves the block. A manual `close()` is skipped in those paths unless I wrap it in `try` and `finally`, which is what the context manager does for me.",
    points: ["runs on errors and returns", "equivalent to try/finally"] }],
  apply: [["Banking", "A database transaction that commits or rolls back."], ["Developer tools", "Temporarily change configuration in a test."], ["Customer support", "A shared HTTP client closed at shutdown."]],
  cards: [["Which two methods make a context manager?", "`__enter__` and `__exit__`."], ["Where does clean-up go in a generator-based one?", "In `finally`, around the `yield`."]],
  more: "Python docs: contextlib.",
});
