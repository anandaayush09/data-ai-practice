import { c, r } from '../schema';
export default c({
  title: "NumPy",
  depth: { da: "conceptual", ds: "working", ai: "working" },
  understand: {
    what: "Arrays of one type with fast element-wise maths and broadcasting between shapes.",
    why: "pandas, scikit-learn and model code are built on it, and loops in Python are slow.",
    how: "Operate on whole arrays. `axis=0` works down the columns, `axis=1` across each row. Broadcasting stretches a size-1 dimension to match.",
    when: "Numeric work: features, vectors, simulations.",
    alternatives: "Plain Python for tiny data; PyTorch tensors on a GPU.",
    misleads: "A shape mistake can broadcast into a large wrong matrix without an error. Integer arrays truncate or overflow.",
    code: r`X_norm = X / np.linalg.norm(X, axis=1, keepdims=True)
scores = X_norm @ q_norm`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `cosine_scores(docs, query)` returning the cosine similarity of each row of `docs` with `query`, without a Python loop.",
      starter: r`import numpy as np
def cosine_scores(docs, query):
    return docs @ query`,
      solution: r`import numpy as np
def cosine_scores(docs, query):
    return (docs @ query) / (np.linalg.norm(docs, axis=1) * np.linalg.norm(query))`,
      tests: r`d = np.array([[2.0, 0.0], [0.0, 3.0], [1.0, 1.0]])
s = cosine_scores(d, np.array([1.0, 0.0]))
assert np.allclose(s, [1, 0, 1 / np.sqrt(2)])` },
  ],
  interview: [{ q: "What is broadcasting?", weak: "Sending data to many machines.",
    strong: "NumPy's rule for operating on arrays of different shapes: dimensions are compared from the right and a size of 1 is stretched to match, without copying. It is convenient and also a source of silent shape bugs, so I check shapes.",
    points: ["compare from the right", "size 1 stretches", "check shapes"] }],
  apply: [["Company knowledge search", "Score a query against many embeddings."], ["Manufacturing", "Normalise sensor readings."], ["Banking", "Simulate many repayment paths."]],
  cards: [["What does axis=0 do in a sum?", "Sums down each column."], ["Shapes (3,1) and (4,) broadcast to?", "(3,4)."]],
  more: "NumPy docs: Broadcasting.",
});
