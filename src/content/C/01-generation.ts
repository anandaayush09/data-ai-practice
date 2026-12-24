import { c, r } from '../schema';
export default c({
  title: "How LLMs generate",
  depth: "working",
  understand: {
    what: "A language model predicts a probability for each possible next token, picks one, appends it and repeats.",
    why: "It explains streaming, variability, cost per token and why confident text can be wrong.",
    how: "Text is tokenised, passed through transformer layers where each position attends to earlier ones, and the last position gives scores (logits) turned into probabilities.",
    when: "Background for every design choice with LLMs.",
    alternatives: "Rules, search or classic models when the output space is small and fixed.",
    misleads: "The model continues plausible text; it does not look facts up. Fluency is not knowledge.",
    code: r`while not done:
    probs = softmax(model(tokens)[-1] / temperature)
    tokens.append(sample(probs))`,
  },
  practice: [
    { kind: "python", prompt: "A toy model: `table[token]` maps to `{next_token: probability}`. Write `generate(table, start, max_new)` using greedy choice; stop at `'<end>'` (not included) or after `max_new` tokens.",
      starter: r`def generate(table, start, max_new):
    return [start]`,
      solution: r`def generate(table, start, max_new):
    out = [start]
    for _ in range(max_new):
        nxt = max(table[out[-1]], key=table[out[-1]].get)
        if nxt == '<end>':
            break
        out.append(nxt)
    return out`,
      tests: r`t = {"a": {"b": .7, "c": .3}, "b": {"<end>": .6, "a": .4}}
assert generate(t, "a", 5) == ["a", "b"]
assert generate({"x": {"x": 1}}, "x", 3) == ["x", "x", "x", "x"]` },
  ],
  interview: [{ q: "Why can an LLM give different answers to the same question?", weak: "It is random inside.",
    strong: "It produces a probability distribution per token and usually samples from it, so temperature and sampling settings change the path. Even at temperature zero, serving details can cause small differences.",
    points: ["distribution over tokens", "sampling", "not fully deterministic"] }],
  apply: [["Customer support", "Explaining variable answers to stakeholders."], ["Developer tools", "Code completion token by token."], ["Voice agents", "Speaking as tokens arrive."]],
  cards: [["What does the model output at each step?", "A probability for every token in the vocabulary."], ["What is autoregressive?", "Each new token depends on those before."]],
  more: "Hands-On Large Language Models.",
});
