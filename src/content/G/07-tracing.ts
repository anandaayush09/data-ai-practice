import { c, r } from '../schema';
export default c({
  title: "Tracing",
  depth: "working",
  understand: {
    what: "Recording each step of a request: prompts, retrievals, tool calls, outputs, timing, tokens and errors, linked by one id.",
    why: "You cannot debug or evaluate what you did not record.",
    how: "Wrap each step in a span with parent and attributes; redact personal data; sample if volume is large.",
    when: "Any multi-step model application, from the first day.",
    alternatives: "Plain logs with a request id; tools such as LangSmith or OpenTelemetry-based ones.",
    misleads: "Traces containing raw user data become a privacy risk of their own.",
    code: r`with span("retrieve", query=q) as s:
    s.set(hits=len(search(q)))`,
  },
  practice: [
    { kind: "python", prompt: "Write `slowest(spans)` where each span is `(id, parent_id, name, ms)`: return the name of the leaf span (no children) with the largest time.",
      starter: r`def slowest(spans):
    return max(spans, key=lambda s: s[3])[2]`,
      solution: r`def slowest(spans):
    parents = {s[1] for s in spans}
    return max((s for s in spans if s[0] not in parents), key=lambda s: s[3])[2]`,
      tests: r`sp = [(1, None, "request", 900), (2, 1, "retrieve", 100), (3, 1, "agent", 750), (4, 3, "llm", 700), (5, 3, "tool", 40)]
assert slowest(sp) == "llm"` },
  ],
  interview: [{ q: "A user says an answer yesterday was wrong. How do you investigate?", weak: "Ask them to try again.",
    strong: "Find the trace by id: what was asked, what was retrieved, the exact prompt and model version, tool results and output. That shows which step failed, and the case goes into the eval set.",
    points: ["trace id", "each step and version", "add to evals"] }],
  apply: [["Voice agents", "Time spent in each stage of a call."], ["E-commerce", "Why a recommendation appeared."], ["Healthcare", "Audit of what was shown."]],
  cards: [["What ties spans of one request together?", "A trace id and parent links."], ["What must be removed from traces?", "Secrets and unnecessary personal data."]],
  more: "LangSmith docs; OpenTelemetry docs.",
});
