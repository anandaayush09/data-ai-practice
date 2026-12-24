import { d, r } from '../../schema';
export default d({
  teach: "What people type is often a poor search query. **Query rewriting** turns it into one or more better ones before retrieval.\n\n### Follow-ups\n\"And for international?\" means nothing on its own. Use the conversation to produce a **standalone** question, such as \"What is the refund time for international orders?\".\n\n### Other rewrites\n- **Expansion**: add synonyms or the official term, so \"sacked\" also finds \"termination\".\n- **Splitting**: \"Compare the leave and notice rules\" becomes two searches.\n- **Several phrasings**: search each and fuse the results.\n- **Hypothetical answer**: draft a guessed answer and search with its embedding, which can sit closer to real passages.\n- **Filters**: pull out dates, product or region and apply them as filters instead of words.\n\n### Cost and risk\nEach rewrite is an extra model call, adding delay, and it can **change the meaning**. So keep the original question in the search too, skip rewriting for queries that are already clear, and log both versions.\n\n### Short inputs\nOne or two words are ambiguous. Sometimes the right move is to ask a clarifying question instead of guessing.\n\n### Evaluate\nCollect real follow-ups with the passage that should be found, and compare retrieval with and without rewriting.\n\nKeep the rewriting instructions short and give two or three examples of follow-ups from your own logs, including one where the question should be left exactly as it was, so the rewriter learns not to change what is already clear.\n\n### Common mistakes\n- Searching with the last message alone.\n- Stuffing the whole chat into the search query.\n- Dropping the original question after rewriting it.\n- Rewriting a product code into something friendlier.",
  example: { kind: "python",
      code: r`history = ['What is the refund time for domestic orders?']
def standalone(question, history):
    if question.lower().startswith('and '):
        topic = history[-1].split(' for ')[0]
        return f"{topic} for {question[8:]}"
    return question
for q in ['And for international orders?', 'Where is my parcel?']:
    print(q, '->', standalone(q, history))`,
      output: "And for international orders? -> What is the refund time for international orders?\nWhere is my parcel? -> Where is my parcel?",
      steps: ["A simple rule stands in for the model that rewrites.", "A follow-up borrows the topic from the earlier question.", "The result can be understood and searched on its own.", "A clear question is left as it is."] },
  practice: [
    { kind: "choice", prompt: "A user asks “what about for managers?” after a question on notice periods. What should be searched?",
      options: ["A full question about the notice period for managers", "The three words exactly as the user typed them just now", "The entire conversation so far, joined into one string", "The word managers alone, to keep the search focused"],
      answer: [0], why: "Resolve the reference into a standalone query." },
    { kind: "python", prompt: "Write `filters(question, regions)`: return `(region or None, question without that word)`, matching whole words ignoring case.",
      starter: r`def filters(question, regions):
    return None, question`,
      solution: r`def filters(question, regions):
    words = question.split()
    for r in regions:
        for w in words:
            if w.lower() == r.lower():
                return r, ' '.join(x for x in words if x != w)
    return None, question`,
      tests: r`assert filters('refund rules Europe please', ['europe', 'asia']) == ('europe', 'refund rules please')
assert filters('refund rules', ['asia']) == (None, 'refund rules')` },
    { kind: "python", prompt: "This replaces the user’s question with the rewrite. Keep both, original first, with no duplicates.", bug: true,
      starter: r`def queries(original, rewrite):
    return [rewrite]`,
      solution: r`def queries(original, rewrite):
    return [original] if rewrite == original else [original, rewrite]`,
      tests: r`assert queries('sacked?', 'termination policy') == ['sacked?', 'termination policy']
assert queries('x', 'x') == ['x']` },
  ],
  held: { kind: "python", prompt: "Write `expand(query, synonyms)`: the query words plus each synonym of any word, without duplicates, in order.",
      starter: r`def expand(query, synonyms):
    return query.split()`,
      solution: r`def expand(query, synonyms):
    out = []
    for w in query.split():
        for t in [w, *synonyms.get(w, [])]:
            if t not in out:
                out.append(t)
    return out`,
      tests: r`s = {'sacked': ['terminated', 'dismissed']}
assert expand('if sacked', s) == ['if', 'sacked', 'terminated', 'dismissed']` },
  interview: [
    { q: "A follow-up “and for international?” returns junk. Why?",
      weak: "The index is out of date.",
      strong: "The search saw only that fragment. I rewrite it into a standalone question using the history, keep the original as a second query, and add such cases to the tests.",
      points: ["missing context", "standalone question", "test it"],
      followups: [["Rewriting adds a second of delay.", "Use a small fast model and skip it when the question is already complete."], ["The rewrite changed the meaning.", "Search with both and log them; tighten the rewriting instructions with examples."], ["The user switched topic.", "The rewriter must be told not to carry the old topic into an unrelated question."]] },
    { q: "What is hypothetical document embedding?",
      weak: "Making up fake documents to index.",
      strong: "Generate a guessed answer to the question and search with its embedding, because it resembles the wording of real passages. The guess is never shown.",
      points: ["guess then search", "not shown"] },
  ],
  checked: {"source": "Hands-On RAG for Production, chapter 1, Introduction to Retrieval Augmented Generation: advanced RAG", "date": "24 December 2026"},
});
