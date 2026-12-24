import { d, r } from '../../schema';
export default d({
  teach: "A large language model does one thing repeatedly: given the text so far, it gives a probability to every possible next **token**. One is picked, added to the text, and the process runs again.\n\n### The loop\n1. Turn the text into tokens.\n2. The model outputs a score for each token in its vocabulary.\n3. Scores become probabilities.\n4. A token is chosen, by taking the top one or by sampling.\n5. Stop at an end token or a length limit.\n\n### What follows from this\n- The answer is written left to right. The model cannot go back and fix an earlier word except by saying so afterwards.\n- It produces what is **likely**, which is often but not always what is true.\n- Asking it to reason first gives later tokens something to build on.\n- Sampling means two runs can differ.\n\n### Training in two stages\n**Pretraining** learns to predict text from a very large corpus. Further training with example answers and preferences teaches it to follow instructions and to refuse some things. The knowledge has a cut-off date; anything newer must be supplied in the prompt.\n\n### Why attention matters\nA transformer looks back over all earlier tokens and weighs which ones matter for the next. That is what lets a model use a document you pasted, and why cost grows with length.\n\n### Common mistakes\n- Thinking the model looks facts up in a database.\n- Expecting it to know today's date or your data without being told.\n- Treating a fluent answer as a checked one.\n- Assuming the same prompt always gives the same text.",
  example: { kind: "python",
      code: r`table = {'the': {'cat': 0.6, 'dog': 0.4}, 'cat': {'sat': 0.9, 'ran': 0.1}, 'dog': {'ran': 1.0}, 'sat': {'<end>': 1.0}, 'ran': {'<end>': 1.0}}
text = ['the']
prob = 1.0
while text[-1] != '<end>':
    options = table[text[-1]]
    word = max(options, key=options.get)
    prob *= options[word]
    text.append(word)
    print(word, 'chosen from', options)
print(' '.join(text[:-1]), round(prob, 2))`,
      output: "cat chosen from {'cat': 0.6, 'dog': 0.4}\nsat chosen from {'sat': 0.9, 'ran': 0.1}\n<end> chosen from {'<end>': 1.0}\nthe cat sat 0.54",
      steps: ["A tiny table stands in for the model: each word has probabilities for the next.", "At each step the most likely word is taken.", "The chosen word becomes the input for the next step.", "The sentence probability is the product of the steps."] },
  practice: [
    { kind: "choice", prompt: "A model is asked about an event after its training cut-off, with no documents supplied. What should you expect?",
      options: ["A plausible sounding answer that may well be invented", "An error saying the date is outside its training data", "An accurate answer, because it searches the web itself", "An empty reply, since no token has any probability"],
      answer: [0], why: "It always produces likely text unless trained or told to say it does not know." },
    { kind: "python", prompt: "Write `greedy(table, start, limit)`: follow the most likely next word until `<end>` or until the list has `limit` words.",
      starter: r`def greedy(table, start, limit):
    return [start]`,
      solution: r`def greedy(table, start, limit):
    out = [start]
    while len(out) < limit:
        options = table.get(out[-1], {})
        if not options:
            break
        word = max(options, key=options.get)
        if word == '<end>':
            break
        out.append(word)
    return out`,
      tests: r`t = {'a': {'b': 0.9, 'c': 0.1}, 'b': {'a': 0.8, '<end>': 0.2}}
assert greedy(t, 'a', 4) == ['a', 'b', 'a', 'b']
assert greedy({'x': {'<end>': 1.0}}, 'x', 5) == ['x']` },
    { kind: "python", prompt: "This turns raw scores into probabilities by dividing by their sum, which fails for negative scores. Use softmax.", bug: true,
      starter: r`import math

def to_probs(scores):
    total = sum(scores)
    return [s / total for s in scores]`,
      solution: r`import math

def to_probs(scores):
    top = max(scores)
    exps = [math.exp(s - top) for s in scores]
    total = sum(exps)
    return [e / total for e in exps]`,
      tests: r`p = to_probs([2.0, -2.0, 0.0])
assert all(v > 0 for v in p)
assert abs(sum(p) - 1) < 1e-9
assert p[0] > p[2] > p[1]` },
  ],
  held: { kind: "python", prompt: "Write `sentence_prob(table, words)`: the probability of the word sequence, 0 if any step is impossible.",
      starter: r`def sentence_prob(table, words):
    return 1.0`,
      solution: r`def sentence_prob(table, words):
    out = 1.0
    for a, b in zip(words, words[1:]):
        out *= table.get(a, {}).get(b, 0)
    return out`,
      tests: r`t = {'a': {'b': 0.5}, 'b': {'c': 0.4}}
assert sentence_prob(t, ['a', 'b', 'c']) == 0.2
assert sentence_prob(t, ['a', 'c']) == 0
assert sentence_prob(t, ['a']) == 1` },
  interview: [
    { q: "What happens between sending a prompt and receiving the answer?",
      weak: "The model searches its memory for the answer.",
      strong: "The text is tokenised, the model computes probabilities for the next token from everything before it, one is chosen, appended and fed back, until a stop token or limit. Nothing is looked up.",
      points: ["tokens", "next token loop", "no lookup"],
      followups: [["Why does the first token take longer than the rest?", "The whole prompt must be processed first; later steps reuse that work."], ["Why does a long prompt cost more and respond later?", "Every input token is processed and billed, so time to first token grows."], ["How can it use a file it never saw in training?", "The file is in the context, and attention reads it while generating."]] },
    { q: "What is the difference between a base model and an instruct model?",
      weak: "Instruct models are bigger.",
      strong: "A base model only continues text. An instruct model has had further training on instructions and preferences, so it answers requests.",
      points: ["continues text", "further training"] },
  ],
  checked: {"source": "Hands-On Large Language Models (Alammar and Grootendorst), chapter 1 and 3, how language models work", "date": "24 December 2026"},
});
