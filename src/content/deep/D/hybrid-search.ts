import { d, r } from '../../schema';
export default d({
  teach: "**Hybrid search** runs keyword search and vector search together and merges the results. Each finds what the other misses.\n\n### Two kinds of match\n**Keyword search**, usually **BM25**, scores documents on the query words they contain, giving more weight to rare words and allowing for document length. It is strong on names, codes and exact phrases.\n\n**Vector search** matches meaning, so \"money back\" finds a refunds page that never says those words. It is weak on exact identifiers.\n\n### Merging\nThe two scores are on different scales and cannot simply be added. **Reciprocal rank fusion** uses positions only: each list gives a document `1 / (k + rank)`, and the sums are sorted. `k` is commonly 60. A document near the top of both lists wins.\n\nThe other way is to normalise both scores and take a weighted sum, which needs tuning and watching.\n\n### Details that matter\n- Keyword search needs sensible tokenisation: codes with hyphens, stemming, other languages.\n- Apply the same filters and permissions to both.\n- Retrieve more from each than you finally need, then fuse and re-rank.\n\n### Deciding\nMeasure on your own queries, grouped by type. If half of them contain identifiers, the gain is usually large.\n\nStart with equal weight for both lists and change it only when the evaluation set shows a clear gain. A weight tuned on a handful of queries usually fails on the next batch, and it is one more setting that someone has to understand and maintain.\n\n### Common mistakes\n- Adding a BM25 score to a cosine score directly.\n- Filtering one branch and not the other.\n- Judging on a few conversational questions only.",
  example: { kind: "python",
      code: r`keyword = ['err-502 guide', 'error list', 'billing']
vector = ['gateway timeouts', 'err-502 guide', 'error list']
scores = {}
for ranking in (keyword, vector):
    for rank, doc in enumerate(ranking, 1):
        scores[doc] = scores.get(doc, 0) + 1 / (60 + rank)
for doc, s in sorted(scores.items(), key=lambda t: -t[1]):
    print(f'{s:.4f}', doc)`,
      output: "0.0325 err-502 guide\n0.0320 error list\n0.0164 gateway timeouts\n0.0159 billing",
      steps: ["Two ranked lists come back for the same query.", "Each position adds a small score, more for higher places.", "Documents present in both lists collect two scores.", "The guide that both found comes first."] },
  practice: [
    { kind: "choice", prompt: "Why does reciprocal rank fusion use ranks rather than scores?",
      options: ["The two searches score on scales that cannot be compared", "Ranks are stored in the index and scores are thrown away", "Scores are always identical for every document returned", "It lets the keyword search be skipped for short queries"],
      answer: [0], why: "Positions are comparable; raw scores are not." },
    { kind: "python", prompt: "Write `idf(word, docs)`: `log(1 + (N - n + 0.5) / (n + 0.5))` where `n` documents contain the word. Each document is a set of words.",
      starter: r`import math

def idf(word, docs):
    return 1.0`,
      solution: r`import math

def idf(word, docs):
    n = sum(word in d for d in docs)
    return math.log(1 + (len(docs) - n + 0.5) / (n + 0.5))`,
      tests: r`d = [{'the', 'err'}, {'the'}, {'the'}]
assert idf('err', d) > idf('the', d) > 0` },
    { kind: "python", prompt: "This merges by adding raw scores, so the keyword scale swamps the other. Divide each list by its own maximum before adding.", bug: true,
      starter: r`def merge(a, b):
    ids = set(a) | set(b)
    return sorted(ids, key=lambda i: -(a.get(i, 0) + b.get(i, 0)))`,
      solution: r`def merge(a, b):
    ta, tb = max(a.values()), max(b.values())
    ids = set(a) | set(b)
    return sorted(ids, key=lambda i: -(a.get(i, 0) / ta + b.get(i, 0) / tb))`,
      tests: r`kw = {'x': 30.0, 'y': 6.0}
vec = {'y': 0.9, 'x': 0.1, 'z': 0.2}
assert merge(kw, vec) == ['y', 'x', 'z']` },
  ],
  held: { kind: "python", prompt: "Write `tokens(text)`: lower-case words split on spaces, keeping a code such as `ERR-502` whole and also adding its parts.",
      starter: r`def tokens(text):
    return text.split()`,
      solution: r`def tokens(text):
    out = []
    for w in text.lower().split():
        out.append(w)
        if '-' in w:
            out.extend(w.split('-'))
    return out`,
      tests: r`assert tokens('Fix ERR-502 now') == ['fix', 'err-502', 'err', '502', 'now']` },
  interview: [
    { q: "Users search for error codes and your vector search misses them. Fix?",
      weak: "Use a bigger embedding model.",
      strong: "Add BM25 keyword search with tokenisation that keeps codes, fuse the lists by rank, apply the same filters, and check the code queries in the evaluation set.",
      points: ["keyword search", "rank fusion", "test those queries"],
      followups: [["Which do you weight more?", "Measured per query type; a query that looks like a code can lean to keyword."], ["Does it add latency?", "Little if the two searches run in parallel."], ["Would a re-ranker replace this?", "No: it can only reorder what was retrieved."]] },
    { q: "What does BM25 reward?",
      weak: "Long documents.",
      strong: "Query terms that are rare in the collection and frequent in the document, with diminishing returns and a penalty for length.",
      points: ["rare terms", "length normalised"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 6, RAG and Agents: combining retrieval methods", "date": "24 December 2026"},
});
