import { c, r } from '../schema';
export default c({
  title: "Neural network basics",
  depth: "conceptual",
  understand: {
    what: "Layers of weighted sums followed by non-linear functions, trained to reduce a loss.",
    why: "It is the base under every deep model you use.",
    how: "Forward pass computes the output; activation such as ReLU adds non-linearity; the output layer and loss match the task.",
    when: "Images, text, audio and large data.",
    misleads: "Without non-linearities many layers collapse into one linear model. On small tables boosting often wins.",
  },
  practice: [
    { kind: "python", prompt: "Write `forward(x, W1, b1, W2, b2)`: ReLU hidden layer, then softmax output.", packages: ["numpy"], 
      starter: r`import numpy as np
def forward(x, W1, b1, W2, b2):
    return x`,
      solution: r`import numpy as np
def forward(x, W1, b1, W2, b2):
    h = np.maximum(0, W1 @ x + b1)
    z = W2 @ h + b2
    e = np.exp(z - z.max())
    return e / e.sum()`,
      tests: r`import numpy as np
p = forward(np.array([1.0, -1.0]), np.eye(2), np.zeros(2), np.eye(2), np.zeros(2))
assert np.allclose(p, [np.e / (np.e + 1), 1 / (np.e + 1)])` },
  ],
  interview: [{ q: "Why do we need activation functions?", weak: "To make training faster.",
    strong: "Without them a stack of linear layers is still linear, so the network could not model curved boundaries.",
    points: ["non-linearity", "stacked linear is linear"] }],
  cards: [["A common hidden activation?", "ReLU."], ["Output activation for multi-class?", "Softmax."]],
  more: "Hands-On Machine Learning: neural networks.",
});
