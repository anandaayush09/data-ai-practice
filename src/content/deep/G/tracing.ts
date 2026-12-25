import { d, r } from '../../schema';
export default d({
  teach: "When an answer is wrong, a log line saying \"request succeeded\" is useless. A trace shows everything that happened for one request.\n\n### Spans\nA trace is a tree of **spans**. One request has child spans for retrieval, each model call, each tool call and each check. A span has a name, start and end, a status and attributes, with a parent link that rebuilds the tree.\n\n### What to record\nModel and prompt version, parameters, input and output tokens, the retrieved document ids and scores, tool names and arguments, results or errors, retries, and the final answer. With these you can reproduce the case.\n\n### One id everywhere\nPass the trace id through every service, show it in the interface or the response, and attach user feedback to it. A complaint then leads straight to the evidence.\n\n### Privacy\nTraces hold what users typed. Redact personal data and secrets **before** storing, restrict who can read them, and delete them after a set period.\n\n### Volume\nKeep all errors and flagged requests, and a sample of ordinary ones. Truncate very large payloads.\n\n### Use\nTraces are the raw material for error analysis, for new test cases and for finding where time and money go: the slowest or most expensive span is where to look first. Parent spans include their children, so compare leaves.\n\n### Standards\nOpenTelemetry defines traces and spans in a vendor-neutral way, and many tools for language models build on it.\n\n### Common mistakes\nLogging only the final answer, no prompt version, secrets in logs, and collecting traces that nobody ever reads.",
  example: { kind: "python",
      code: r`spans = [(1, None, 'request', 2300), (2, 1, 'retrieve', 180), (3, 1, 'agent', 2050),
         (4, 3, 'llm plan', 600), (5, 3, 'tool orders_api', 1200), (6, 3, 'llm answer', 230)]
kids = {}
for s in spans:
    kids.setdefault(s[1], []).append(s)
def show(parent=None, depth=0):
    for i, p, name, ms in kids.get(parent, []):
        print('  ' * depth + f'{name} {ms}ms')
        show(i, depth + 1)
show()
leaves = [s for s in spans if s[0] not in kids]
print('slowest step:', max(leaves, key=lambda s: s[3])[2])`,
      output: "request 2300ms\n  retrieve 180ms\n  agent 2050ms\n    llm plan 600ms\n    tool orders_api 1200ms\n    llm answer 230ms\nslowest step: tool orders_api",
      steps: ["Parent links rebuild the tree of one request.", "Indentation shows which step called which.", "The request and agent spans are large only because they contain the others.", "Among the leaves, the orders API is where the time goes, not the model."] },
  practice: [
    { kind: "choice", prompt: "A user says yesterday's answer was wrong. What lets you find exactly what happened?",
      options: ["A stored trace looked up by its id, with prompt version and retrieved documents", "Server CPU graphs", "The total number of requests", "Running the same question again today and assuming the answer will be identical to yesterday's"],
      answer: [0], why: "Today's run may differ in data, prompt or model." },
    { kind: "python", prompt: "Write `redact_attrs(attrs, secret)`: return a copy of a dict where keys in the set `secret` become \"[redacted]\", including in nested dicts. Do not change the input.", bug: true,
      starter: r`def redact_attrs(attrs, secret):
    for k in secret:
        attrs[k] = '[redacted]'
    return attrs`,
      solution: r`def redact_attrs(attrs, secret):
    out = {}
    for k, v in attrs.items():
        if k in secret:
            out[k] = '[redacted]'
        elif isinstance(v, dict):
            out[k] = redact_attrs(v, secret)
        else:
            out[k] = v
    return out`,
      tests: r`a = {'model': 'm', 'token': 't', 'user': {'email': 'e', 'plan': 'p'}}
r = redact_attrs(a, {'token', 'email'})
assert r == {'model': 'm', 'token': '[redacted]', 'user': {'email': '[redacted]', 'plan': 'p'}}
assert a['token'] == 't' and a['user']['email'] == 'e'` },
    { kind: "python", prompt: "Write `self_time(spans)`: spans are `(id, parent, ms)` with children running one after another. Return `{id: ms minus the children ms}`.",
      starter: r`def self_time(spans):
    return {i: ms for i, p, ms in spans}`,
      solution: r`def self_time(spans):
    out = {i: ms for i, p, ms in spans}
    for i, p, ms in spans:
        if p in out:
            out[p] -= ms
    return out`,
      tests: r`assert self_time([(1, None, 100), (2, 1, 30), (3, 1, 60), (4, 3, 50)]) == {1: 10, 2: 30, 3: 10, 4: 50}` },
  ],
  held: { kind: "python", prompt: "Write `should_keep(trace_id, error, flagged, percent)`: keep every error or flagged trace, and otherwise `percent` of traces, decided by SHA-256 of the id modulo 100.",
      starter: r`def should_keep(trace_id, error, flagged, percent):
    return error`,
      solution: r`import hashlib
def should_keep(trace_id, error, flagged, percent):
    if error or flagged:
        return True
    return int(hashlib.sha256(trace_id.encode()).hexdigest(), 16) % 100 < percent`,
      tests: r`assert should_keep('a', True, False, 0) and should_keep('a', False, True, 0)
assert not should_keep('a', False, False, 0) and should_keep('a', False, False, 100)
kept = sum(should_keep(str(i), False, False, 10) for i in range(2000))
assert 140 < kept < 260
assert should_keep('x', False, False, 50) == should_keep('x', False, False, 50)` },
  interview: [
    { q: "A user says an answer yesterday was wrong. How do you investigate?",
      weak: "Ask the same question again.",
      strong: "Find the trace by user and time or its id, check the retrieved documents, prompt and model version and tool results, find the first step that went wrong, reproduce it with those inputs, fix and add it to the test set.",
      points: ["trace lookup", "first failing step", "add a test case"],
      followups: [["What if there is no trace?", "Add tracing with ids and versions first; reproduce as closely as possible and say what cannot be known."], ["What must not be stored?", "Secrets and unneeded personal data; redact at write time and limit access and retention."], ["How is a trace different from logs?", "It links the steps of one request with parents and timings, instead of separate lines."]] },
    { q: "Which span attributes matter most for an LLM call?",
      weak: "Only the latency.",
      strong: "Model and prompt version, tokens in and out, latency, finish reason and error, plus the inputs and output where privacy allows.",
      points: ["versions and tokens", "finish reason"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 10, Monitoring and Observability", "date": "24 December 2026"},
});
