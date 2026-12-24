import { c, r } from '../schema';
export default c({
  title: "Chunking",
  depth: "working",
  understand: {
    what: "Splitting documents into passages small enough to embed and large enough to make sense.",
    why: "A retriever can only return what you cut; a bad cut separates the answer from its context.",
    how: "Prefer natural boundaries (headings, paragraphs), a size limit in tokens, some overlap, and keep the title and source with each chunk.",
    when: "Every document index.",
    alternatives: "Parent-child retrieval (search small, return the larger section); no chunking for short records.",
    misleads: "Tables and code split mid-way become nonsense. A chunk saying 'it is not allowed' without its heading answers the wrong question.",
    code: r`chunk = f"{title} > {heading}\n{text}"`,
  },
  practice: [
    { kind: "python", prompt: "Write `chunk(words, size, overlap)`: lists of at most `size` words, each starting `size - overlap` after the previous, stopping once a chunk reaches the end.",
      starter: r`def chunk(words, size, overlap):
    return [words]`,
      solution: r`def chunk(words, size, overlap):
    out, i = [], 0
    while True:
        out.append(words[i:i + size])
        if i + size >= len(words):
            return out
        i += size - overlap`,
      tests: r`w = list(range(10))
assert chunk(w, 4, 1) == [[0, 1, 2, 3], [3, 4, 5, 6], [6, 7, 8, 9]]
assert chunk(w, 20, 5) == [w]
assert chunk(w, 5, 0) == [w[:5], w[5:]]` },
  ],
  interview: [{ q: "How do you choose a chunk size?", weak: "500 tokens is the standard.",
    strong: "Start from the documents' structure and the questions, then test sizes against a labelled set using retrieval recall and answer quality. Small chunks match precisely but lose context; large ones dilute the match and cost tokens.",
    points: ["structure aware", "measure recall", "trade-off"] }],
  apply: [["Legal", "Chunk by clause."], ["Developer tools", "Chunk code by function."], ["Healthcare", "Keep tables whole with headings."]],
  cards: [["Why overlap?", "So a sentence cut at a boundary is still whole somewhere."], ["What should travel with each chunk?", "Title, heading and source."]],
  more: "Hands-On RAG: chunking.",
});
