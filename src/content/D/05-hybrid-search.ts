import { c, r } from '../schema';
export default c({
  title: "Hybrid search",
  depth: "working",
  understand: {
    what: "Combining keyword search (BM25) with vector search and merging the rankings.",
    why: "Keywords catch exact codes and names; vectors catch paraphrases.",
    how: "Run both, then merge with reciprocal rank fusion: each list adds 1 / (k + rank) to a document's score.",
    when: "Most real document search.",
    alternatives: "Weighted score mixing, which needs comparable scores.",
    misleads: "Adding raw scores from different systems mixes unrelated scales.",
    code: r`score[doc] += 1 / (60 + rank)`,
  },
  practice: [
    { kind: "python", prompt: "Write `rrf(rankings, k=60)` returning document ids ordered by fused score (ties by id).",
      starter: r`def rrf(rankings, k=60):
    return rankings[0]`,
      solution: r`def rrf(rankings, k=60):
    score = {}
    for ranking in rankings:
        for rank, doc in enumerate(ranking, 1):
            score[doc] = score.get(doc, 0) + 1 / (k + rank)
    return sorted(score, key=lambda d: (-score[d], d))`,
      tests: r`assert rrf([["a", "b", "c"], ["c", "a", "d"]]) == ["a", "c", "b", "d"]
assert rrf([["x"], ["y"]]) == ["x", "y"]` },
  ],
  interview: [{ q: "Users search for error codes and your vector search misses them. Fix?", weak: "Use a bigger embedding model.",
    strong: "Add keyword search and fuse the two rankings, and consider exact-match filtering for codes. Then check recall on a set that includes such queries.",
    points: ["keyword for exact terms", "fusion", "test those queries"] }],
  apply: [["Developer tools", "Function names and error codes."], ["Legal", "Case numbers plus meaning."], ["E-commerce", "Model numbers."]],
  cards: [["What does RRF use: scores or ranks?", "Ranks."], ["What is BM25?", "A keyword relevance ranking."]],
  more: "Hands-On RAG: hybrid search.",
});
