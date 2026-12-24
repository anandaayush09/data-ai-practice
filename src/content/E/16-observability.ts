import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Tracing and observability",
  depth: "working",
  understand: {
    what: "Recording each run as a trace of steps with inputs, outputs, timing, tokens and errors.",
    why: "Without it you cannot say why an agent did something.",
    how: "Give each request an id, record a span per model and tool call, redact personal data, and watch latency, cost, error and escalation rates.",
    when: "From the first prototype.",
    misleads: "Healthy uptime says nothing about wrong answers. Sample real traces and read them.",
    code: r`def traced(name, fn, trace, clock):
    start = clock()
    try:
        return fn()
    finally:
        trace.append({"name": name, "ms": (clock() - start) * 1000})`,
  },
  practice: [{ kind: "python", prompt: "Write `traced(name, fn, trace)` that returns `fn()` and appends `{\"name\", \"ok\", \"ms\"}` to `trace`, also when `fn` raises (then `ok` is False and the error continues).",
    starter: r`def traced(name, fn, trace):
    result = fn()
    trace.append({"name": name, "ok": True, "ms": 0})
    return result`,
    solution: r`import time

def traced(name, fn, trace):
    start, ok = time.perf_counter(), False
    try:
        result = fn()
        ok = True
        return result
    finally:
        trace.append({"name": name, "ok": ok, "ms": (time.perf_counter() - start) * 1000})`,
    tests: r`t = []
assert traced("a", lambda: 5, t) == 5
try:
    traced("b", lambda: 1 / 0, t)
    raise AssertionError("should raise")
except ZeroDivisionError:
    pass
assert [(s["name"], s["ok"]) for s in t] == [("a", True), ("b", False)]
assert all(s["ms"] >= 0 for s in t)`, bug: true }],
  interview: [{ q: "A user says the agent gave a wrong answer yesterday. How do you find out why?", weak: "Try the same question again.",
    strong: "Find the trace by request or user id and read each step: what was retrieved, which tool was called with what, and the model's output. That shows whether retrieval, the tool, the prompt or the model failed. I add the case to the evaluation set.",
    points: ["trace by id", "step by step", "locate the failing part", "add to evals"] }],
  apply: [["Customer support", "Replay why a refund was offered."], ["Voice agents", "Find which step causes the pause."], ["Banking", "An audit trail for each action."]],
  cards: [["What is a span?", "One timed step inside a trace."], ["What must be removed from traces?", "Secrets and unnecessary personal data."]],
  more: "OpenTelemetry concepts; LangSmith docs.",
});
