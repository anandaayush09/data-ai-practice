import { c, r } from '../schema';
export default c({
  title: "Embeddings for retrieval",
  depth: "working",
  understand: {
    what: "Turning text into vectors so that similar meanings are close, then ranking by cosine similarity.",
    why: "It finds passages that answer a question in different words.",
    how: "Use one model for documents and queries, follow its instructions for query prefixes, normalise if needed, and re-embed everything when you change model.",
    when: "Semantic search, clustering, matching.",
    alternatives: "Keyword search such as BM25, or both together.",
    misleads: "Similar is not the same as relevant: 'cancel my order' and 'do not cancel my order' are close. Exact codes and names are often missed.",
    code: r`scores = doc_vecs @ q_vec   # both normalised
top = scores.argsort()[::-1][:k]`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `top_k(docs, q, k)`: indices of the `k` rows of `docs` most similar to `q` by cosine similarity, best first.",
      starter: r`import numpy as np
def top_k(docs, q, k):
    return list(range(k))`,
      solution: r`import numpy as np
def top_k(docs, q, k):
    s = docs @ q / (np.linalg.norm(docs, axis=1) * np.linalg.norm(q))
    return np.argsort(-s, kind="stable")[:k].tolist()`,
      tests: r`import numpy as np
d = np.array([[0.0, 1.0], [5.0, 0.1], [1.0, 1.0]])
assert top_k(d, np.array([1.0, 0.0]), 2) == [1, 2]` },
  ],
  interview: [{ q: "You switch to a better embedding model. What must you do?", weak: "Just use it for new queries.",
    strong: "Re-embed all documents, since vectors from different models are not comparable, build a new index alongside the old, compare on the evaluation set, then switch over.",
    points: ["not comparable", "re-index", "evaluate before switching"] }],
  apply: [["Recruiting", "Matching profiles to roles."], ["Cybersecurity", "Grouping similar alerts."], ["E-commerce", "Finding similar products."]],
  cards: [["Can you mix vectors from two models?", "No."], ["Where do embeddings struggle?", "Exact identifiers and negation."]],
  more: "Hands-On Large Language Models: embeddings.",
});
