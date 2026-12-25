import { d, r } from '../../schema';
export default d({
  teach: "An AI system design answer is a walk through one request: what happens from the moment a user asks until they get a reply, and what can go wrong on the way.\n\n### Start with requirements\nAsk before drawing: who uses it, how many requests, how fast, how accurate, what data, what must never happen. Say your assumptions aloud with numbers.\n\n### A typical path\n1. **Gateway:** sign in, rate limit, request id.\n2. **Input checks:** size, abuse, personal data.\n3. **Router:** which kind of request is this?\n4. **Cache:** has this exact question been answered?\n5. **Retrieval or tools:** fetch what the model needs, filtered by permission.\n6. **Model call:** with a prompt built from versioned parts.\n7. **Output checks:** format, grounding, forbidden content.\n8. **Response and record:** stream the answer, log the trace, collect feedback.\n\n### For each box\nSay what it takes and returns, how long it takes, what happens when it fails and what is recorded. That turns a drawing into a design.\n\n### Build up\nBegin with the simplest version that works: retrieval and one model call. Add routing, caching and guardrails only for a problem you can name.\n\n### Finish with operations\nHow you evaluate before release, what you monitor, what it costs per request and how you roll back a bad prompt.\n\n### In the room\nDraw left to right and narrate one example request through it, such as an employee asking about leave. Then let the interviewer choose where to go deeper, and keep your assumptions visible so they can correct them.\n\n### Common mistakes\n- Drawing tools before asking what the system is for.\n- No numbers.\n- No failure path.\n- Forgetting permissions on retrieved data.",
  example: { kind: "python",
      code: r`steps = [('gateway', 20), ('input check', 30), ('retrieve', 150), ('model', 1800), ('output check', 100)]
total = sum(ms for _, ms in steps)
for name, ms in steps:
    print(f'{name:<13}{ms:>5} ms  {ms / total:>4.0%}')
print(f'total        {total:>5} ms')`,
      output: "gateway         20 ms    1%\ninput check     30 ms    1%\nretrieve       150 ms    7%\nmodel         1800 ms   86%\noutput check   100 ms    5%\ntotal         2100 ms",
      steps: ["Each step of the path gets an estimate.", "The sum shows whether the target can be met.", "The model call is most of the time.", "So streaming and a smaller model matter more than a faster gateway."] },
  practice: [
    { kind: "choice", prompt: "What should you do first when asked to design an AI assistant?",
      options: ["Ask about users, load, speed, accuracy, data and what must never happen", "Choose the model and the vector database that you would like to use", "Draw every component that a large production system might ever need", "Explain how attention works inside the models that could be chosen"],
      answer: [0], why: "Design follows requirements." },
    { kind: "python", prompt: "Write `handle(q, cache, retrieve, model)`: return the cached answer if present; otherwise get passages, return `\"not covered\"` if none, else `model(q, passages)`, and cache only that model answer.",
      starter: r`def handle(q, cache, retrieve, model):
    return model(q, retrieve(q))`,
      solution: r`def handle(q, cache, retrieve, model):
    if q in cache:
        return cache[q]
    passages = retrieve(q)
    if not passages:
        return 'not covered'
    cache[q] = model(q, passages)
    return cache[q]`,
      tests: r`calls = []
c = {}
m = lambda q, p: calls.append(q) or 'A'
assert handle('x', c, lambda q: ['p'], m) == 'A'
assert handle('x', c, lambda q: ['p'], m) == 'A'
assert calls == ['x']
assert handle('y', c, lambda q: [], m) == 'not covered'
assert 'y' not in c` },
    { kind: "python", prompt: "This assistant caches by question only, so staff see answers built from documents they may not read. Fix `key`.", bug: true,
      starter: r`def key(question, user):
    return question.strip().lower()`,
      solution: r`def key(question, user):
    return (tuple(sorted(user['groups'])), question.strip().lower())`,
      tests: r`hr = {'groups': ['hr', 'all']}
it = {'groups': ['all']}
assert key('Salary bands?', hr) != key('Salary bands?', it)
assert key(' salary bands? ', hr) == key('Salary bands?', {'groups': ['all', 'hr']})` },
  ],
  held: { kind: "python", prompt: "Write `fallback(primary, backup, q)`: return `(\"primary\", reply)`; if it raises, `(\"backup\", reply)`; if both raise, `(\"error\", None)`.",
      starter: r`def fallback(primary, backup, q):
    return ('primary', primary(q))`,
      solution: r`def fallback(primary, backup, q):
    for name, fn in (('primary', primary), ('backup', backup)):
        try:
            return name, fn(q)
        except Exception:
            pass
    return 'error', None`,
      tests: r`ok = lambda q: q.upper()
def bad(q):
    raise TimeoutError
assert fallback(ok, bad, 'a') == ('primary', 'A')
assert fallback(bad, ok, 'a') == ('backup', 'A')
assert fallback(bad, bad, 'a') == ('error', None)` },
  interview: [
    { q: "Design an assistant that answers from company policy documents.",
      weak: "Put a chatbot on top of the documents.",
      strong: "Clarify users, volume and accuracy. Index documents with owners and access rules; on each question authenticate, retrieve with permission filters, re-rank, answer with citations or say not covered; log, evaluate on a question set and monitor.",
      points: ["requirements first", "permission filtered retrieval", "citations, evaluation and monitoring"],
      followups: [["A policy changes daily.", "Re-index on change, remove old chunks and show the document date in the answer."], ["How do you know it is good enough to launch?", "Agreed thresholds on a labelled set for retrieval and answer correctness, plus a small pilot with feedback."], ["Traffic grows a hundred times.", "Cache common questions, scale the stateless services, watch model rate limits and cost, and queue non-urgent work."]] },
    { q: "What do you record for each request?",
      weak: "Only the answer.",
      strong: "A trace id, user and permissions, the retrieved passages, prompt and model versions, the reply, latency, tokens and feedback, with personal data masked.",
      points: ["trace of inputs and versions", "mask personal data"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 10, AI Engineering Architecture and User Feedback", "date": "24 December 2026"},
});
