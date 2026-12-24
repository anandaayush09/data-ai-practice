import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "The ReAct loop, written by hand",
  depth: "working",
  understand: {
    what: "The model reasons, picks a tool, the program runs it, and the result (the observation) goes back to the model until it answers.",
    why: "Every agent framework is this loop with extras. Writing it once lets you debug any of them.",
    how: "Keep a message list. Each turn the model returns either a tool call or a final answer. Append the tool result, including errors, and go again, up to a limit.",
    when: "As the base of a single agent with a handful of tools.",
    misleads: "The model does not run anything. Your code does, so your code is responsible for what gets executed.",
    code: r`for step in range(limit):
    reply = model(messages)
    if "answer" in reply:
        return reply["answer"]
    result = TOOLS[reply["tool"]](reply["input"])
    messages.append({"role": "tool", "content": str(result)})`,
  },
  practice: [{ kind: "python", prompt: "Write `run(model, tools, question, limit=5)`. `model(messages)` returns `{\"tool\": name, \"input\": x}` or `{\"answer\": text}`. Append each observation as `{\"role\": \"tool\", \"content\": str}`. An unknown tool or a tool that raises becomes an observation starting `error`. Return `None` after `limit` model calls.",
    starter: r`def run(model, tools, question, limit=5):
    messages = [{"role": "user", "content": question}]
    reply = model(messages)
    return reply.get("answer")`,
    solution: r`def run(model, tools, question, limit=5):
    messages = [{"role": "user", "content": question}]
    for _ in range(limit):
        reply = model(messages)
        if "answer" in reply:
            return reply["answer"]
        try:
            result = str(tools[reply["tool"]](reply["input"]))
        except Exception as e:
            result = f"error: {type(e).__name__} {e}"
        messages.append({"role": "tool", "content": result})
    return None`,
    tests: r`def scripted(replies):
    seen = []
    def model(messages):
        seen.append([m["content"] for m in messages])
        return replies[min(len(seen), len(replies)) - 1]
    model.seen = seen
    return model

tools = {"double": lambda x: x * 2}
m = scripted([{"tool": "double", "input": 4}, {"answer": "eight"}])
assert run(m, tools, "q") == "eight"
assert m.seen[1][-1] == "8"
m = scripted([{"tool": "nope", "input": 1}, {"answer": "ok"}])
assert run(m, tools, "q") == "ok" and m.seen[1][-1].startswith("error")
m = scripted([{"tool": "double", "input": 1}])
assert run(m, tools, "q", limit=3) is None and len(m.seen) == 3` }],
  interview: [{ q: "Walk me through what happens during one agent turn.", weak: "The LLM calls the tool.",
    strong: "The application sends the conversation and tool schemas to the model. The model returns text or a structured request naming a tool and arguments. My code validates the arguments, checks permission, runs the tool, and appends the result to the conversation. Then the model is called again, until it answers or a limit is hit.",
    points: ["model only requests", "code validates and runs", "result fed back", "stop conditions"] }],
  apply: [["Company knowledge search", "Search, read, search again, then answer with citations."], ["Travel", "Check flights, then hotels near the arrival time."], ["Cybersecurity", "Look up an address, then check related logs."]],
  cards: [["Who executes a tool call?", "Your program, not the model."], ["What should a failed tool return to the model?", "A short error message it can act on."]],
  more: "The ReAct paper (Yao and others); Anthropic tool use docs.",
});
