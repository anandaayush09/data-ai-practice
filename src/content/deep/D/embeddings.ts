import { d, r } from '../../schema';
export default d({
  teach: "An **embedding** is a list of numbers that places a text in a space where similar meanings are close. Search becomes finding the nearest points.\n\n### Similarity\n**Cosine similarity** compares direction and ignores length. The dot product equals it when vectors are normalised to length one. Use the measure the model was trained with.\n\n### Query and document\nSome models expect different prefixes or settings for questions and for passages. Using them wrongly lowers quality without any error.\n\n### Choosing a model\nTest on your own questions. Public benchmarks do not know your jargon, languages or document style. Weigh quality against dimension, which drives storage and search time, price, input length limit and whether data may leave your systems.\n\n### Changing models\nVectors from different models are not comparable. Switching means **embedding everything again**, ideally into a new index that you compare and then swap.\n\n### What embeddings miss\nThey capture meaning, not exact strings. Order numbers, error codes, names and negations (\"not covered\") can be poorly separated, which is why keyword search is used alongside.\n\n### Operations\nEmbed in batches, store the model name and version with each vector, and re-embed only the chunks that changed, using a hash of the text.\n\nLook at the nearest neighbours of a few queries by hand before trusting the numbers. It shows quickly whether the model understands your terms, and which kinds of question will need keyword search beside it.\n\n### Common mistakes\n- Mixing two models in one index.\n- Treating a similarity score as a probability.\n- Using one threshold across different models.\n- Embedding text longer than the model reads, which is silently cut.",
  example: { kind: "python",
      code: r`import math
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.hypot(*a) * math.hypot(*b))
docs = {'refunds': [0.9, 0.1], 'delivery': [0.2, 0.9], 'long refunds page': [9.0, 1.0]}
query = [1.0, 0.0]
for name, v in docs.items():
    print(name, 'cosine', round(cosine(query, v), 3), 'dot', round(sum(x * y for x, y in zip(query, v)), 1))`,
      output: "refunds cosine 0.994 dot 0.9\ndelivery cosine 0.217 dot 0.2\nlong refunds page cosine 0.994 dot 9.0",
      steps: ["Two numbers stand in for hundreds.", "Cosine gives the same score to a vector and a longer copy of it.", "The dot product is ten times larger for the longer one.", "Normalising the vectors makes the two measures agree."] },
  practice: [
    { kind: "choice", prompt: "You move to a new embedding model. What must happen to the index?",
      options: ["Every stored chunk is embedded again with the new model", "Only documents added from today use the newer model", "Old vectors are scaled to match the new dimension size", "Nothing, since vectors of equal length are compatible"],
      answer: [0], why: "Spaces from different models do not align." },
    { kind: "python", prompt: "Write `normalise(v)`: scale to length 1; a zero vector is returned unchanged.",
      starter: r`import math

def normalise(v):
    return v`,
      solution: r`import math

def normalise(v):
    n = math.sqrt(sum(x * x for x in v))
    return [x / n for x in v] if n else v`,
      tests: r`assert normalise([3, 4]) == [0.6, 0.8]
assert normalise([0, 0]) == [0, 0]` },
    { kind: "python", prompt: "This re-embeds everything on every run. Return only ids whose text hash differs from the stored one.", bug: true,
      starter: r`import hashlib

def stale(docs, stored):
    return list(docs)`,
      solution: r`import hashlib

def stale(docs, stored):
    return [i for i, text in docs.items() if stored.get(i) != hashlib.sha256(text.encode()).hexdigest()]`,
      tests: r`h = hashlib.sha256(b'same').hexdigest()
assert stale({'a': 'same', 'b': 'new'}, {'a': h}) == ['b']
assert stale({'a': 'changed'}, {'a': h}) == ['a']` },
  ],
  held: { kind: "python", prompt: "Write `nearest(query, docs, threshold)`: the id with the highest dot product if it reaches the threshold, else None.",
      starter: r`def nearest(query, docs, threshold):
    return next(iter(docs))`,
      solution: r`def nearest(query, docs, threshold):
    score = lambda i: sum(a * b for a, b in zip(query, docs[i]))
    best = max(docs, key=score)
    return best if score(best) >= threshold else None`,
      tests: r`d = {'x': [1, 0], 'y': [0, 1]}
assert nearest([0.2, 0.9], d, 0.5) == 'y'
assert nearest([0.1, 0.2], d, 0.5) is None` },
  interview: [
    { q: "How do you choose an embedding model?",
      weak: "Take the top of the leaderboard.",
      strong: "Build a small set of real queries with their correct passages, measure retrieval for a few candidates, and weigh that against cost, dimension, language support, input limit and data rules.",
      points: ["own test set", "cost and size", "constraints"],
      followups: [["Users write in mixed Hindi and English.", "Include such queries in the test and pick a multilingual model that scores well on them."], ["Storage is too large.", "Use a smaller dimension or quantisation and measure the loss in recall."], ["Would fine-tuning the embedder help?", "Sometimes, with enough pairs of queries and passages from your domain."]] },
    { q: "Why does semantic search miss product codes?",
      weak: "The database is broken.",
      strong: "A code carries little meaning, so near-identical codes sit close together. Exact keyword search finds it; combine the two.",
      points: ["meaning not strings", "hybrid"] },
  ],
  checked: {"source": "Hands-On Large Language Models (Alammar and Grootendorst), chapter 2 and 10, tokens and embeddings; creating text embedding models", "date": "24 December 2026"},
});
