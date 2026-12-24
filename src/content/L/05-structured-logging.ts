import { c, r } from '../schema';
export default c({
  title: "Structured logging",
  depth: "working",
  understand: {
    what: "Logs as fields, usually JSON, with level, time and request id.",
    why: "You can search and count them when something fails.",
    how: "Log events with fields, use levels sensibly, add a correlation id, never log secrets.",
    when: "Every service.",
    misleads: "A wall of free text cannot be queried; logging everything costs money and leaks data.",
  },
  practice: [
    { kind: "python", prompt: "Write `line(event, level=\"info\", **fields)` returning a JSON string with `event`, `level` and the fields, dropping any field named `password` or `token`.", 
      starter: r`def line(event, level="info", **fields):
    return f"{level} {event}"`,
      solution: r`import json
def line(event, level="info", **fields):
    safe = {k: v for k, v in fields.items() if k not in ("password", "token")}
    return json.dumps({"event": event, "level": level, **safe}, default=str)`,
      tests: r`import json
d = json.loads(line("login", user=7, password="x", token="y"))
assert d == {"event": "login", "level": "info", "user": 7}
assert json.loads(line("fail", "error"))["level"] == "error"` },
  ],
  interview: [{ q: "What makes a useful log line?", weak: "A print of the variable.",
    strong: "A named event with level, request id and the fields needed to act, without sensitive values.",
    points: ["fields", "id", "no secrets"] }],
  apply: [["Banking", "Audit trails."], ["Logistics", "Tracing a shipment event."], ["Customer support", "Finding a failed chat."]],
  cards: [["What links logs of one request?", "A request id."], ["ERROR against WARNING?", "Something failed against something to watch."]],
});
