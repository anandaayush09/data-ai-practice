import { d, r } from '../../schema';
export default d({
  teach: "When an agent gives a wrong answer you need to see what it saw and did. A **trace** records one request from start to finish.\n\n### Traces and spans\nA trace is a tree of **spans**. Each span is one unit of work, such as a model call, a search or a tool call, with a parent, a start and end time, attributes and a status. The root span covers the whole request.\n\n### What to record\n- Model and prompt version, settings.\n- Input and output, or a redacted form.\n- Tool name, arguments, result and errors.\n- Tokens, cost and time per step.\n- A trace id that is also attached to user feedback.\n\n### Metrics from traces\nTask success rate, steps per task, tool error rate, limit hits, latency at the 50th and 95th percentile, cost per completed task. Averages hide the slow and expensive tail.\n\n### Privacy\nTraces hold whatever users typed. Mask personal data and secrets before storing, restrict who can read them and delete them on a schedule. Sampling lowers cost, but keep all failures.\n\n### Using them\nStart from a complaint, find the trace and ask at which step it went wrong. Save that case into your test set, so the same fault is caught before the next release.\n\n### Start small\nOne structured log line per step, all sharing a request id, is already far better than nothing. Move to a tracing standard such as OpenTelemetry when several services are involved and you need to follow a request across them.\n\n### Common mistakes\n- Logging only the final answer.\n- No ids linking steps of one request.\n- Adding parent and child times together.\n- Collecting dashboards that nobody uses to change anything.",
  example: { kind: "python",
      code: r`spans = [('request', None, 2.4, 0), ('plan', 'request', 0.6, 300), ('search', 'request', 1.1, 0), ('answer', 'request', 0.7, 900)]
total = [s for s in spans if s[1] is None][0][2]
children = [s for s in spans if s[1] == 'request']
slowest = max(children, key=lambda s: s[2])
print('total seconds:', total)
print('slowest step :', slowest[0], f'{slowest[2] / total:.0%}')
print('tokens       :', sum(s[3] for s in spans))`,
      output: "total seconds: 2.4\nslowest step : search 46%\ntokens       : 1200",
      steps: ["Each span has a name, parent, duration and tokens.", "The root span gives the time the user waited.", "The slowest child shows where to look first.", "Tokens add up across the model calls."] },
  practice: [
    { kind: "choice", prompt: "A user says yesterday's answer was wrong. What do you need most?",
      options: ["The trace of that request, with each step, its inputs and its outputs", "The average response time of the service over the whole of yesterday", "The total number of tokens that were used by all of the users that day", "A new run of the same question today, to see what it now replies with"],
      answer: [0], why: "Only the record of that run shows where it went wrong." },
    { kind: "python", prompt: "Write `summarise(spans)`: each has `name`, `ms`, `tokens` and `error`. Return `{\"tokens\": total, \"errors\": count, \"slowest\": name}`.",
      starter: r`def summarise(spans):
    return {}`,
      solution: r`def summarise(spans):
    return {'tokens': sum(s['tokens'] for s in spans), 'errors': sum(1 for s in spans if s['error']), 'slowest': max(spans, key=lambda s: s['ms'])['name']}`,
      tests: r`s = [{'name': 'plan', 'ms': 5, 'tokens': 10, 'error': False}, {'name': 'tool', 'ms': 50, 'tokens': 0, 'error': True}]
assert summarise(s) == {'tokens': 10, 'errors': 1, 'slowest': 'tool'}` },
    { kind: "python", prompt: "A dashboard shows requests taking twice as long as users see. Fix `latency`: use the root span, whose parent is `None`.", bug: true,
      starter: r`def latency(spans):
    return sum(s['ms'] for s in spans)`,
      solution: r`def latency(spans):
    return sum(s['ms'] for s in spans if s['parent'] is None)`,
      tests: r`s = [{'ms': 100, 'parent': None}, {'ms': 60, 'parent': 'r'}, {'ms': 40, 'parent': 'r'}]
assert latency(s) == 100` },
  ],
  held: { kind: "python", prompt: "Write `redact(record, keys)`: return a copy of nested dicts and lists with the value of any key in `keys` replaced by `\"***\"`, leaving the original unchanged.",
      starter: r`def redact(record, keys):
    return record`,
      solution: r`def redact(record, keys):
    if isinstance(record, dict):
        return {k: '***' if k in keys else redact(v, keys) for k, v in record.items()}
    if isinstance(record, list):
        return [redact(v, keys) for v in record]
    return record`,
      tests: r`r = {'user': {'email': 'a@b', 'id': 1}, 'calls': [{'token': 't', 'ok': True}]}
assert redact(r, {'email', 'token'}) == {'user': {'email': '***', 'id': 1}, 'calls': [{'token': '***', 'ok': True}]}
assert r['user']['email'] == 'a@b'` },
  interview: [
    { q: "How do you find why an agent gave a wrong answer yesterday?",
      weak: "Ask it the question again.",
      strong: "Find the trace by user and time, walk the spans: what was retrieved, what each tool returned, what the model was sent. Fix the first wrong step and add the case to the evaluation set.",
      points: ["trace by id", "step by step to the first fault", "add to test set"],
      followups: [["There is no trace.", "Then say so, add tracing with ids and versions, and meanwhile reproduce from stored inputs if any."], ["The same input now gives a right answer.", "Outputs vary and data changes, so compare the recorded context with today's, and run the recorded input several times."], ["Traces contain card numbers.", "Mask at capture, delete stored ones, restrict access and report it under the company's data rules."]] },
    { q: "What do you monitor for an agent in production?",
      weak: "Server uptime.",
      strong: "Task success, tool errors, steps and cost per task, latency percentiles, limit hits and handovers, plus sampled quality review.",
      points: ["success and quality", "cost and latency percentiles", "tool errors and limits"] },
  ],
  checked: {"source": "OpenTelemetry documentation: Traces", "url": "https://opentelemetry.io/docs/concepts/signals/traces/", "date": "24 December 2026"},
});
