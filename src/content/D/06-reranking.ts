import { c, r } from '../schema';
export default c({
  title: "Re-ranking",
  depth: "working",
  understand: {
    what: "A second, slower model that scores each candidate together with the query and reorders them.",
    why: "Retrieval is fast but rough; a cross-encoder reads both texts together and judges better.",
    how: "Retrieve a few dozen, re-rank, keep the best few, and drop those under a threshold.",
    when: "The right passage is often found but not near the top.",
    alternatives: "Better chunking or embeddings, an LLM as the re-ranker.",
    misleads: "It cannot recover what retrieval never returned. It adds latency and cost per candidate.",
    code: r`scores = cross_encoder.predict([(q, d) for d in candidates])`,
  },
  practice: [
    { kind: "python", prompt: "Write `rerank(query, candidates, score, keep, min_score)`: score each candidate with `score(query, text)`, drop those below `min_score`, and return the best `keep` texts, best first.",
      starter: r`def rerank(query, candidates, score, keep, min_score):
    return candidates[:keep]`,
      solution: r`def rerank(query, candidates, score, keep, min_score):
    scored = sorted(((score(query, c), c) for c in candidates), key=lambda x: -x[0])
    return [c for s, c in scored if s >= min_score][:keep]`,
      tests: r`s = lambda q, t: len(set(q.split()) & set(t.split()))
assert rerank("refund time", ["shipping", "refund time days", "refund"], s, 2, 1) == ["refund time days", "refund"]
assert rerank("zzz", ["a"], s, 3, 1) == []` },
  ],
  interview: [{ q: "When is a re-ranker worth it?", weak: "Always add one.",
    strong: "When recall at 50 is good but the top few are not. I measure that gap, then weigh the quality gain against added latency and cost.",
    points: ["recall high but ranking poor", "latency and cost"] }],
  apply: [["Company knowledge search", "Picking the right policy version."], ["Customer support", "Best article first."], ["Healthcare", "Most relevant guideline."]],
  cards: [["Bi-encoder against cross-encoder?", "Separate embeddings versus scoring the pair together."], ["Can re-ranking fix poor recall?", "No."]],
  more: "Hands-On Large Language Models: semantic search and reranking.",
});
