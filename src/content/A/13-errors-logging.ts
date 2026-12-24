import { c, r } from '../schema';
export default c({
  title: "Errors, logging and debugging",
  depth: "working",
  understand: {
    what: "Exceptions signal failure and travel up the call stack until caught. Logging records what happened with a level and context.",
    why: "In production there is no debugger attached; logs and error types are what you have.",
    how: "Catch specific exceptions where you can act on them. `raise NewError() from e` keeps the cause. `logger.exception` records the traceback. Use `else` and `finally` for success and clean-up paths.",
    when: "Handle what you can recover from; let the rest fail loudly.",
    misleads: "`except Exception: pass` makes the program look healthy while it is silently wrong.",
    code: r`import logging
log = logging.getLogger(__name__)

def load(path):
    try:
        return open(path).read()
    except FileNotFoundError:
        log.warning("missing file", extra={"path": path})
        return ""`,
  },
  practice: [{ kind: "python", prompt: "Write `load_amounts(lines)` returning `(total, bad)`: add up each line that parses as a number, and collect the unparseable lines in `bad`. Do not swallow other errors, so `None` as input must still raise `TypeError`.",
    starter: r`def load_amounts(lines):
    total, bad = 0.0, []
    try:
        for line in lines:
            total += float(line)
    except Exception:
        pass
    return total, bad`,
    solution: r`def load_amounts(lines):
    total, bad = 0.0, []
    for line in lines:
        try:
            total += float(line)
        except ValueError:
            bad.append(line)
    return total, bad`,
    tests: r`assert load_amounts(["1", "x", "2.5"]) == (3.5, ["x"])
try:
    load_amounts(None)
    raise AssertionError("must not swallow")
except TypeError:
    pass` }],
  interview: [{ q: "A nightly job reports success but the numbers are wrong. How do you investigate?", weak: "Add print statements and run it again.",
    strong: "First check whether errors are being swallowed and whether row counts match the source. I read logs for warnings and compare input counts, rejected counts and output totals at each step. Then I reproduce with the smallest failing input, fix it and add a test and an alert.",
    points: ["look for swallowed errors", "reconcile counts per step", "reproduce small", "add test and alert"] }],
  apply: [["Banking", "Rejected transactions are counted and reported, never dropped."], ["Logistics", "One bad shipment record does not stop the batch."], ["Healthcare", "A failed lab import raises an alert."]],
  cards: [["What is wrong with `except Exception: pass`?", "It hides every failure, including bugs."], ["How do you keep the original cause when re-raising?", "`raise NewError() from e`."]],
  more: "Python docs: Errors and exceptions; logging how-to.",
});
