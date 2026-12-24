import { c, r } from '../schema';
export default c({
  title: "Self-attention",
  depth: "working",
  understand: {
    what: "Each position builds its output as a weighted mix of all positions, with weights from query-key similarity.",
    why: "It is the core of transformers and a standard interview topic.",
    how: "Project inputs into Q, K and V; scores are Q times K transposed over the square root of the key size; softmax each row; multiply by V. A causal mask hides later positions.",
    when: "Explaining any transformer.",
    misleads: "Attention weights are not a faithful explanation of the output.",
  },
  practice: [
    { kind: "python", prompt: "Write `attention(Q, K, V, causal=False)`.", packages: ["numpy"], 
      starter: r`import numpy as np
def attention(Q, K, V, causal=False):
    return V`,
      solution: r`import numpy as np
def attention(Q, K, V, causal=False):
    s = Q @ K.T / np.sqrt(K.shape[1])
    if causal:
        s = np.where(np.triu(np.ones_like(s), 1) == 1, -np.inf, s)
    w = np.exp(s - s.max(axis=1, keepdims=True))
    w /= w.sum(axis=1, keepdims=True)
    return w @ V`,
      tests: r`import numpy as np
V = np.array([[1.0, 0.0], [0.0, 1.0]])
Z = np.zeros((2, 2))
assert np.allclose(attention(Z, Z, V), [[0.5, 0.5], [0.5, 0.5]])
assert np.allclose(attention(Z, Z, V, True), [[1, 0], [0.5, 0.5]])` },
  ],
  interview: [{ q: "Why divide by the square root of d?", weak: "To make numbers small.",
    strong: "Dot products grow with dimension, which pushes softmax into saturation with tiny gradients; scaling keeps the variance steady.",
    points: ["dot product variance", "softmax saturation"] }],
  apply: [["Developer tools", "Why long files cost more."], ["Voice agents", "Choosing context length."], ["Legal", "Long-document limits."]],
  cards: [["What does a causal mask do?", "Stops a position seeing later ones."], ["Cost as length grows?", "Quadratic."]],
  more: "Your learning notes on self-attention.",
});
