import { d, r } from '../../schema';
export default d({
  teach: "**Retrieval-augmented generation** finds relevant text first and then asks the model to answer from it. It lets a model use private or recent information without retraining.\n\n### Two pipelines\n**Indexing**, done ahead of time: load documents, clean them, split them into chunks, turn each into an embedding and store it with its source and permissions.\n\n**Answering**, per question: turn the question into a search, retrieve candidates, filter by what this user may see, re-rank, put the best into the prompt and generate an answer with citations.\n\n### Where it fails\nEach stage can lose the answer:\n- the document was never indexed, or was parsed badly;\n- the chunk split the answer from its context;\n- search missed it;\n- it was found but cut from the prompt;\n- the model ignored it or added to it.\n\nDebug by checking the stages in that order, starting with whether the right passage was retrieved at all.\n\n### When to say nothing\nIf the best result is weak, say the documents do not cover it. A confident answer from an irrelevant passage is worse than none.\n\n### Against other choices\nIf the material is small, put it all in the prompt. If the answer is in a database, query it. Fine-tuning changes behaviour and style, and is a poor way to add facts that change.\n\nKeep a log for each question of what was retrieved and what was sent. Without that record a wrong answer cannot be traced to a stage.\n\n### Common mistakes\n- Judging only the final answer, so the failing stage stays unknown.\n- Never updating or deleting indexed documents.\n- Filtering permissions after generation.\n- Sending every retrieved chunk to the model.",
  example: { kind: "python",
      code: r`docs = {'leave': 'Staff get 20 days of leave each year', 'travel': 'Travel is booked through the portal', 'exit': 'Notice period is 60 days'}
def search(question):
    words = set(question.lower().split())
    scored = [(len(words & set(t.lower().split())) / len(words), k) for k, t in docs.items()]
    return max(scored)
for q in ['how many days of leave', 'what is the dress code']:
    score, key = search(q)
    print(q, '->', f'{key} {score:.2f}', '| answer from it' if score >= 0.5 else '| say not covered')`,
      output: "how many days of leave -> leave 0.60 | answer from it\nwhat is the dress code -> travel 0.40 | say not covered",
      steps: ["Word overlap stands in for embedding search.", "The best passage is found for each question.", "A good match is passed to the model.", "A weak match leads to an honest refusal."] },
  practice: [
    { kind: "choice", prompt: "The right passage is retrieved but the answer is still wrong. Which stage do you look at?",
      options: ["The prompt and generation step that used the passage", "The embedding model that was used to index the text", "The way the documents were split into the chunks", "The number of documents that are held in the index"],
      answer: [0], why: "Retrieval worked, so the fault is after it." },
    { kind: "python", prompt: "Write `build_context(hits, limit)`: `hits` is a list of `(score, id, words)`; take the highest scores while the word total stays within limit, and return the ids in that order.",
      starter: r`def build_context(hits, limit):
    return []`,
      solution: r`def build_context(hits, limit):
    out, used = [], 0
    for score, doc, words in sorted(hits, reverse=True):
        if used + words <= limit:
            out.append(doc)
            used += words
    return out`,
      tests: r`h = [(0.2, 'c', 50), (0.9, 'a', 80), (0.5, 'b', 60)]
assert build_context(h, 130) == ['a', 'c']
assert build_context(h, 40) == []` },
    { kind: "python", prompt: "This filters by permission **after** taking the top results, so a user can receive fewer than `k`. Filter first.", bug: true,
      starter: r`def search(docs, allowed, k):
    top = sorted(docs, key=lambda d: -d[1])[:k]
    return [d[0] for d in top if d[0] in allowed]`,
      solution: r`def search(docs, allowed, k):
    ok = [d for d in docs if d[0] in allowed]
    return [d[0] for d in sorted(ok, key=lambda d: -d[1])[:k]]`,
      tests: r`d = [('secret', 0.9), ('a', 0.8), ('b', 0.7)]
assert search(d, {'a', 'b'}, 2) == ['a', 'b']` },
  ],
  held: { kind: "python", prompt: "Write `failing_stage(indexed, retrieved, used)`: given booleans, return `\"indexing\"`, `\"retrieval\"`, `\"context\"` or `\"generation\"` for a wrong answer.",
      starter: r`def failing_stage(indexed, retrieved, used):
    return 'generation'`,
      solution: r`def failing_stage(indexed, retrieved, used):
    if not indexed:
        return 'indexing'
    if not retrieved:
        return 'retrieval'
    if not used:
        return 'context'
    return 'generation'`,
      tests: r`assert failing_stage(False, False, False) == 'indexing'
assert failing_stage(True, False, False) == 'retrieval'
assert failing_stage(True, True, False) == 'context'
assert failing_stage(True, True, True) == 'generation'` },
  interview: [
    { q: "RAG or fine-tuning for a company knowledge assistant?",
      weak: "Fine-tune on the documents.",
      strong: "RAG: facts change, answers need sources and permissions differ by user. Fine-tuning suits a consistent style or format, and can be added later.",
      points: ["facts change", "citations and permissions", "fine-tune for behaviour"],
      followups: [["A policy changed this morning.", "Re-index that document and remove the old chunks; no model change needed."], ["The documents are only twenty pages.", "Put them in the prompt and skip retrieval, using caching."], ["How do you keep salaries private?", "Store access rules with each chunk and filter in the search by the signed-in user."]] },
    { q: "How do you debug a bad RAG answer?",
      weak: "Change the model.",
      strong: "Trace one question: was the document indexed and parsed, was the chunk retrieved, did it reach the prompt, did the model use it. Fix the first stage that fails.",
      points: ["stage by stage", "check retrieval first"] },
  ],
  checked: {"source": "Hands-On RAG for Production, chapter 1, Introduction to Retrieval Augmented Generation", "date": "24 December 2026"},
});
