import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Stopping: limits and loop detection",
  depth: "working",
  understand: {
    what: "Rules that end a run: a final answer, a step or time or cost limit, or repeated identical actions.",
    why: "An agent without limits can loop until the bill arrives.",
    how: "Count steps, track tool calls already made, set a deadline, and return a clear partial result when stopping.",
    when: "Every agent.",
    misleads: "Hitting the limit and returning the last draft as if complete hides the failure.",
    code: r`seen = set()
for step in range(MAX_STEPS):
    call = model(history)
    key = (call.name, call.arg)
    if key in seen:
        return "stopped: repeating"
    seen.add(key)`,
  },
  practice: [{ kind: "python", prompt: "Write `run(calls, max_steps)`: `calls` is the sequence of `(tool, arg)` the model wants, ending with `(\"finish\", text)`. Return `(\"done\", text)`, `(\"loop\", None)` on a repeated identical call, or `(\"limit\", None)` after `max_steps` tool calls.",
    starter: r`def run(calls, max_steps):
    for tool, arg in calls:
        if tool == "finish":
            return "done", arg`,
    solution: r`def run(calls, max_steps):
    seen = set()
    for tool, arg in calls:
        if tool == "finish":
            return "done", arg
        if (tool, arg) in seen:
            return "loop", None
        if len(seen) == max_steps:
            return "limit", None
        seen.add((tool, arg))
    return "limit", None`,
    tests: r`assert run([("s", "a"), ("finish", "ok")], 5) == ("done", "ok")
assert run([("s", "a"), ("s", "a"), ("finish", "ok")], 5) == ("loop", None)
assert run([("s", "a"), ("s", "b"), ("s", "c")], 2) == ("limit", None)
assert run([("s", "a"), ("s", "b"), ("finish", "x")], 2) == ("done", "x")` }],
  interview: [{ q: "How do you stop an agent from running forever?", weak: "Tell it in the prompt to stop when done.",
    strong: "Enforce it in code: maximum steps, time and spend, detection of repeated calls, and a fallback when a limit is reached that says what was and was not done. I alert on the rate of limit hits, since it shows a tool or prompt problem.",
    points: ["limits in code", "repeat detection", "honest fallback", "monitor limit hits"] }],
  apply: [["Developer tools", "A code fixer that gives up after five failed test runs."], ["Voice agents", "A time budget per reply."], ["Customer support", "Hand over after two failed lookups."]],
  cards: [["Name three kinds of limit.", "Steps, time and cost."], ["What should happen when a limit is hit?", "Stop and report the partial state honestly."]],
  more: "LangGraph docs: recursion limit.",
});
