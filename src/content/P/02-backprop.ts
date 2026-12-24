import { c, r } from '../schema';
export default c({
  title: "Backpropagation",
  depth: "conceptual",
  understand: {
    what: "Applying the chain rule from the loss backwards to get the gradient of every weight.",
    why: "It is how networks learn.",
    how: "Store values in the forward pass, then pass gradients back layer by layer and step against them.",
    when: "Explaining training and debugging it.",
    misleads: "Gradients accumulate in some frameworks unless cleared each step.",
  },
  practice: [
    { kind: "python", prompt: "For one neuron with output `y = w*x + b` and loss `(y - t)**2`, write `grads(w, b, x, t)` returning `(dw, db)`.", 
      starter: r`def grads(w, b, x, t):
    return (0, 0)`,
      solution: r`def grads(w, b, x, t):
    d = 2 * (w * x + b - t)
    return (d * x, d)`,
      tests: r`f = lambda w, b: (w * 3 + b - 5) ** 2
dw, db = grads(2.0, 1.0, 3.0, 5.0)
e = 1e-6
assert abs(dw - (f(2 + e, 1) - f(2 - e, 1)) / (2 * e)) < 1e-4
assert abs(db - (f(2, 1 + e) - f(2, 1 - e)) / (2 * e)) < 1e-4` },
  ],
  interview: [{ q: "Explain backpropagation simply.", weak: "The network learns from mistakes.",
    strong: "Compute the loss, then use the chain rule backwards to find how much each weight contributed, and move each weight a small step against its gradient.",
    points: ["chain rule", "gradient", "update"] }],
  cards: [["What is stored in the forward pass?", "Intermediate values needed for gradients."], ["Which optimiser is a common default?", "Adam."]],
  more: "Hands-On Machine Learning: neural networks.",
});
