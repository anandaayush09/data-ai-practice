import { c, r } from '../schema';
export default c({
  title: "Sampling settings",
  depth: "working",
  understand: {
    what: "Temperature reshapes the next-token probabilities; top-p and top-k limit which tokens can be picked.",
    why: "They trade consistency against variety.",
    how: "Low temperature for extraction and tool calls; higher for brainstorming. Change one setting at a time and evaluate.",
    when: "Tuning behaviour.",
    alternatives: "Ask for several options in one call.",
    misleads: "Temperature zero is not a guarantee of truth or of identical output.",
    code: r`p = softmax(logits / temperature)`,
  },
  practice: [
    { kind: "python", packages: ["numpy"], prompt: "Write `probs(logits, temperature, top_p=1.0)`: softmax with temperature, then keep the smallest set of most likely tokens whose total reaches `top_p`, zero the rest and renormalise.",
      starter: r`import numpy as np
def probs(logits, temperature, top_p=1.0):
    e = np.exp(logits)
    return e / e.sum()`,
      solution: r`import numpy as np
def probs(logits, temperature, top_p=1.0):
    z = np.asarray(logits, float) / temperature
    p = np.exp(z - z.max())
    p /= p.sum()
    order = np.argsort(-p)
    n = int(np.searchsorted(np.cumsum(p[order]), top_p - 1e-12)) + 1
    out = np.zeros_like(p)
    out[order[:n]] = p[order[:n]]
    return out / out.sum()`,
      tests: r`import numpy as np
l = np.log([0.5, 0.3, 0.2])
assert np.allclose(probs(l, 1.0), [0.5, 0.3, 0.2])
assert probs(l, 0.1)[0] > 0.99
assert np.allclose(probs(l, 1.0, 0.7), [0.625, 0.375, 0])` },
  ],
  interview: [{ q: "What does temperature do?", weak: "It makes the model more creative and smarter.",
    strong: "It divides the logits before softmax: below one sharpens the distribution toward the top tokens, above one flattens it. It changes variety, not knowledge.",
    points: ["scales logits", "sharper or flatter", "no new knowledge"] }],
  apply: [["Banking", "Consistent extraction from forms."], ["Education", "Varied practice questions."], ["E-commerce", "Several product descriptions."]],
  cards: [["Temperature for structured extraction?", "Low."], ["What does top-p limit?", "Sampling to the most likely tokens making up p of the probability."]],
  more: "Hands-On Large Language Models: generation.",
});
