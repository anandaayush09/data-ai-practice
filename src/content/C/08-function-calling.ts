import { c, r } from '../schema';
export default c({
  title: "Function calling",
  depth: "working",
  understand: {
    what: "You describe tools; the model replies with a tool name and arguments; your code runs it and returns the result.",
    why: "It lets a model read live data and act.",
    how: "Give each tool a clear description and schema, validate arguments, check permissions, return errors as results, and limit the loop.",
    when: "The answer needs data or an action outside the model.",
    alternatives: "Retrieval for documents; a fixed workflow when the steps never vary.",
    misleads: "The model can call the wrong tool with plausible arguments. It never runs anything itself: your code does, with your permissions.",
    code: r`{"name": "get_order", "arguments": {"order_id": 42}}`,
  },
  practice: [
    { kind: "python", prompt: "Write `dispatch(call, tools)`: `call` is `{'name':..., 'arguments': {...}}`, `tools[name] = (function, required_names)`. Return `{'ok': result}` or `{'error': message}` for unknown tools, missing or extra arguments, or exceptions.",
      starter: r`def dispatch(call, tools):
    f, _ = tools[call['name']]
    return {'ok': f(**call['arguments'])}`,
      solution: r`def dispatch(call, tools):
    if call['name'] not in tools:
        return {'error': 'unknown tool'}
    f, required = tools[call['name']]
    args = call.get('arguments', {})
    if set(args) != set(required):
        return {'error': f'arguments must be {sorted(required)}'}
    try:
        return {'ok': f(**args)}
    except Exception as e:
        return {'error': str(e)}`,
      tests: r`t = {"add": (lambda a, b: a + b, ["a", "b"])}
assert dispatch({"name": "add", "arguments": {"a": 1, "b": 2}}, t) == {"ok": 3}
assert "error" in dispatch({"name": "rm", "arguments": {}}, t)
assert "error" in dispatch({"name": "add", "arguments": {"a": 1}}, t)
assert "error" in dispatch({"name": "add", "arguments": {"a": 1, "b": "x"}}, t)` },
  ],
  interview: [{ q: "Explain function calling to an engineer.", weak: "The model runs your functions.",
    strong: "The model only proposes a call as structured data. The application validates it, enforces permissions, executes, and sends the result back for the next step. Errors go back too so it can correct itself, within a step limit.",
    points: ["model proposes, app executes", "validate and authorise", "loop limits"] }],
  apply: [["Banking", "Read a balance for the signed-in user."], ["Travel", "Search and hold a booking."], ["Developer tools", "Run tests."]],
  cards: [["Who executes a tool?", "Your application."], ["What do you return on failure?", "An error message the model can act on."]],
  more: "Provider tool-use documentation.",
});
