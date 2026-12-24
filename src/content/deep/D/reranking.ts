import { d, r } from '../../schema';
export default d({
  teach: "A **re-ranker** takes the candidates from a fast search and scores each one against the query with a more careful model. It is the usual second stage of retrieval.\n\n### Why two stages\nEmbedding search compares a query vector with stored document vectors, computed separately, so it is fast and coarse. A **cross-encoder** reads the query and one passage **together**, which judges relevance much better but must run once per pair.\n\nSo search millions cheaply, keep perhaps 20 to 100, and re-rank only those down to the few you send to the model.\n\n### What it gives\n- Better passages at the top, so less context is needed.\n- A score usable as a cut-off for \"nothing relevant\". Choose that cut-off from labelled examples, since scales differ by model.\n\n### What it costs\nLatency and money grow with the number of candidates and their length. Run the pairs in a batch, cap the passage length and cache repeats.\n\n### Limits\nIt cannot recover a passage the first stage missed. So measure first-stage **recall** at the candidate size, and ranking quality after re-ranking.\n\n### Other signals\nNewer versions, trusted sources or what the user may see can be applied as rules on top of the model's score.\n\nLog the scores of the chosen passages. A week of them shows where relevant and irrelevant results separate, which is how a sensible cut-off is found.\n\n### Common mistakes\n- Re-ranking five candidates and expecting a change.\n- Using it to fix poor chunking.\n- Keeping a fixed number of passages even when all score badly.\n- Never comparing with and without it on the same questions.",
  example: { kind: "python",
      code: r`query = 'refund for damaged item'
candidates = ['our refund history', 'damaged item refund steps', 'item sizes']
def cheap(q, d):
    return len(set(q.split()) & set(d.split()))
def careful(q, d):
    words = d.split()
    together = 'damaged item' in d and 'refund' in words
    return cheap(q, d) / len(words) + (1 if together else 0)
first = sorted(candidates, key=lambda d: -cheap(query, d))
print('first stage:', first)
print('re-ranked:', [(d, round(careful(query, d), 2)) for d in sorted(first, key=lambda d: -careful(query, d))])`,
      output: "first stage: ['damaged item refund steps', 'our refund history', 'item sizes']\nre-ranked: [('damaged item refund steps', 1.75), ('item sizes', 0.5), ('our refund history', 0.33)]",
      steps: ["A rough score orders the candidates.", "A second scorer looks at the query and passage together.", "It rewards the passage that is really about the question.", "Only the few best would be sent to the model."] },
  practice: [
    { kind: "choice", prompt: "The correct passage is not among the 50 candidates. Will a re-ranker help?",
      options: ["No, it only reorders what the first stage returned", "Yes, it searches the whole index a second time over", "Yes, provided that it is a large enough cross-encoder", "No, because re-rankers only work on keyword results"],
      answer: [0], why: "Improve recall in the first stage." },
    { kind: "python", prompt: "Write `two_stage(docs, coarse, fine, n, k)`: take the `n` best by `coarse`, then the `k` best of those by `fine`.",
      starter: r`def two_stage(docs, coarse, fine, n, k):
    return docs[:k]`,
      solution: r`def two_stage(docs, coarse, fine, n, k):
    pool = sorted(docs, key=coarse, reverse=True)[:n]
    return sorted(pool, key=fine, reverse=True)[:k]`,
      tests: r`d = [1, 2, 3, 4, 5]
assert two_stage(d, lambda x: x, lambda x: -x, 3, 2) == [3, 4]` },
    { kind: "python", prompt: "This always returns `k` passages, even irrelevant ones. Keep only scores of at least `min_score`.", bug: true,
      starter: r`def keep(scored, k, min_score):
    return [d for d, s in sorted(scored, key=lambda t: -t[1])[:k]]`,
      solution: r`def keep(scored, k, min_score):
    return [d for d, s in sorted(scored, key=lambda t: -t[1])[:k] if s >= min_score]`,
      tests: r`s = [('a', 0.9), ('b', 0.1), ('c', 0.6)]
assert keep(s, 3, 0.5) == ['a', 'c']
assert keep(s, 2, 0.95) == []` },
  ],
  held: { kind: "python", prompt: "Write `rerank_ms(candidates, batch, ms_per_batch)`: the time to score all candidates in batches.",
      starter: r`def rerank_ms(candidates, batch, ms_per_batch):
    return candidates * ms_per_batch`,
      solution: r`def rerank_ms(candidates, batch, ms_per_batch):
    return -(-candidates // batch) * ms_per_batch`,
      tests: r`assert rerank_ms(100, 32, 40) == 160
assert rerank_ms(32, 32, 40) == 40
assert rerank_ms(0, 32, 40) == 0` },
  interview: [
    { q: "When is a re-ranker worth it?",
      weak: "Always add one.",
      strong: "When the right passage is usually retrieved but not near the top, and the added latency fits the budget. I compare answer quality and time with and without on the same question set.",
      points: ["recall good but order poor", "latency budget", "compare"],
      followups: [["How many candidates?", "Enough for recall to level off, within the time budget."], ["It adds 600 ms.", "Fewer or shorter candidates, batching, a smaller model or only for hard queries."], ["Could the LLM itself re-rank?", "It can, at higher cost and latency; a dedicated model is usually cheaper."]] },
    { q: "Bi-encoder against cross-encoder?",
      weak: "Same thing.",
      strong: "A bi-encoder embeds query and document separately, so documents can be precomputed; a cross-encoder reads them together and is more accurate but cannot be precomputed.",
      points: ["separate versus together", "precompute or not"] },
  ],
  checked: {"source": "Hands-On Large Language Models (Alammar and Grootendorst), chapter 8, Semantic Search and Retrieval-Augmented Generation: reranking", "date": "24 December 2026"},
});
