import { c, r } from '../schema';
export default c({
  title: "RAG flow",
  depth: "working",
  understand: {
    what: "Retrieval-augmented generation: find relevant passages, put them in the prompt, and have the model answer from them.",
    why: "It gives a model private or fresh knowledge without retraining, with sources you can show.",
    how: "Offline: load, chunk, embed, index. Online: embed the question, retrieve, optionally re-rank, build the prompt, generate with citations, and refuse when nothing relevant is found.",
    when: "Answers must come from a body of documents that changes.",
    alternatives: "Put the whole document in a long context; a database query for structured facts; fine-tuning for style rather than facts.",
    misleads: "A fluent answer with a citation can still not follow from the cited text. If retrieval misses, the model may answer from memory.",
    atScale: "Permissions must be filtered at retrieval, indexes need updates and deletions, and each stage needs its own latency and quality measure.",
    code: r`hits = index.search(embed(question), k=5)
prompt = f"Answer only from the sources. If they do not say, say so.\n{format(hits)}\n\nQ: {question}"`,
  },
  practice: [
    { kind: "python", prompt: "Write `answer(question, search, llm, min_score=0.3)`. `search(question)` returns `[(score, id, text), ...]`. If no hit reaches `min_score`, return `\"I don't know\"` without calling the model. Otherwise call `llm(prompt)` with every good hit written as `[id] text`, followed by the question.",
      starter: r`def answer(question, search, llm, min_score=0.3):
    return llm(question)`,
      solution: r`def answer(question, search, llm, min_score=0.3):
    hits = [h for h in search(question) if h[0] >= min_score]
    if not hits:
        return "I don't know"
    sources = "\n".join(f"[{i}] {t}" for _, i, t in hits)
    return llm(f"Answer only from these sources and cite them.\n{sources}\n\nQuestion: {question}")`,
      tests: r`seen = []
def llm(p):
    seen.append(p); return "ok"
assert answer("q?", lambda q: [(0.1, "a", "x")], llm) == "I don't know"
assert not seen
assert answer("q?", lambda q: [(0.9, "d1", "refunds take 5 days"), (0.1, "d2", "noise")], llm) == "ok"
assert "[d1] refunds take 5 days" in seen[0] and "noise" not in seen[0] and "q?" in seen[0]` },
  ],
  interview: [{ q: "Explain how a RAG system works and where it fails.", weak: "You put documents in a vector database and ask the model.",
    strong: "Indexing: parse, chunk, embed, store with metadata. Query: retrieve, filter by permission, re-rank, build a grounded prompt, answer with citations or refuse. Failures split into retrieval (not found or ranked low) and generation (ignores or misreads), so I measure them separately.",
    points: ["two phases", "retrieval against generation failures", "refusal and citations"] }],
  apply: [["Company knowledge search", "Answering policy questions."], ["Legal", "Finding clauses with references."], ["Customer support", "Answers from help articles."]],
  cards: [["Two places a RAG answer can go wrong?", "Retrieval and generation."], ["What should happen with no relevant passage?", "Say it does not know."]],
  more: "Hands-On RAG; AI Engineering: context construction.",
});
