import { c, r } from '../schema';
export default c({
  title: "Embeddings",
  depth: "working",
  understand: {
    what: "Dense vectors learned so that related items sit close together.",
    why: "They carry meaning into classic models, search and clustering.",
    how: "Take a pretrained encoder, pool token vectors into one, and use them as features or for similarity.",
    when: "When wording varies and meaning matters.",
    misleads: "They reflect the training data, including its biases, and are weak on rare codes and negation.",
  },
  practice: [
    { kind: "python", prompt: "Write `mean_pool(tokens, mask)`: average the rows of `tokens` where `mask` is 1.", packages: ["numpy"], 
      starter: r`import numpy as np
def mean_pool(tokens, mask):
    return tokens.mean(axis=0)`,
      solution: r`import numpy as np
def mean_pool(tokens, mask):
    m = np.asarray(mask)[:, None]
    return (tokens * m).sum(axis=0) / m.sum()`,
      tests: r`import numpy as np
t = np.array([[1.0, 2.0], [3.0, 4.0], [100.0, 100.0]])
assert np.allclose(mean_pool(t, [1, 1, 0]), [2, 3])` },
  ],
  interview: [{ q: "TF-IDF or embeddings for classification?", weak: "Embeddings always.",
    strong: "Compare both on the same split. Embeddings help with paraphrases and little data; TF-IDF can win when specific words decide the class.",
    points: ["compare fairly", "when each helps"] }],
  apply: [["Recruiting", "Matching skills."], ["E-commerce", "Similar products."], ["Company knowledge search", "Finding related documents."]],
  cards: [["What does pooling do?", "Combines token vectors into one."], ["Mean pooling must ignore what?", "Padding tokens."]],
  more: "Hands-On Large Language Models: embeddings.",
});
