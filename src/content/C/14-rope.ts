import { c, r } from '../schema';
export default c({
  title: "RoPE in LLMs",
  depth: "conceptual",
  understand: {
    what: "Rotary position embedding: rotating query and key pairs by an angle that depends on position.",
    why: "Attention alone ignores order; rotating makes scores depend on relative distance.",
    when: "Understanding modern transformers and long-context tricks.",
    how: "Split each query and key into pairs; rotate pair i by position times a frequency. The dot product then depends on the difference of positions.",
    misleads: "Stretching a model beyond its trained length is not automatic; it usually needs rescaling and testing.",
    code: r`angle = pos / 10000 ** (2 * i / dim)`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `rotate(v, angle)` rotating a 2D vector. The test shows the dot product depends only on the position difference.",
      starter: r`import numpy as np
def rotate(v, angle):
    return v * angle`,
      solution: r`import numpy as np
def rotate(v, angle):
    c, s = np.cos(angle), np.sin(angle)
    return np.array([c * v[0] - s * v[1], s * v[0] + c * v[1]])`,
      tests: r`import numpy as np
q, k = np.array([1.0, 2.0]), np.array([0.5, -1.0])
a = rotate(q, 7) @ rotate(k, 4)
assert np.isclose(a, rotate(q, 103) @ rotate(k, 100))
assert np.allclose(rotate(np.array([1.0, 0.0]), np.pi / 2), [0, 1])` },
  ],
  interview: [{ q: "Why does RoPE work?", weak: "It adds position numbers to words.",
    strong: "It rotates queries and keys by position-dependent angles, so their dot product depends on the relative offset, without adding to the embeddings or learning a table.",
    points: ["rotation", "relative position", "applied to queries and keys"] }],
  cards: [["What gets rotated?", "Queries and keys."], ["What does the score depend on?", "Relative position."]],
  more: "Your learning notes on RoPE.",
});
