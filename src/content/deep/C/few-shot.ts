import { d, r } from '../../schema';
export default d({
  teach: "**Few-shot** prompting shows the model examples of input and wanted output inside the prompt. It is often the quickest way to pin down format and judgement that are hard to describe.\n\n### Zero, one, few\nStart with clear instructions and no examples. Add a few when the format drifts, the labels are your own, or borderline cases are judged wrongly.\n\n### Choosing examples\n- **Cover the classes**, and include hard and borderline cases.\n- Keep them **varied**; the model copies patterns you did not intend, such as length or always answering yes.\n- Make sure they are correct. One wrong example teaches the mistake.\n- Do not let the order form a pattern, such as all positives first.\n\n### Cost and alternatives\nEvery example is sent with every request. If you need hundreds, retrieve the few most similar to the current input, or fine-tune.\n\n### Keep test data apart\nExamples in the prompt must not also be in the evaluation set, or the score is inflated: it is the same leakage as in machine learning.\n\n### Say what they are\nIntroduce examples as illustrations and describe the rule behind them, so the model does not treat them as the only allowed answers.\n\nStart with two or three examples and add one only when a specific failure calls for it. Keep a note of which case each example is there to fix, so that it can be removed when the instructions or the model improve.\n\n### Common mistakes\n- Several near-identical examples.\n- Examples that contradict the instructions.\n- Real customer data pasted into a prompt.\n- Judging improvement on the very cases used as examples.",
  example: { kind: "python",
      code: r`pool = [('great app', 'pos'), ('love it', 'pos'), ('crashes daily', 'neg'), ('refund please', 'neg'), ('it is okay', 'neu')]
def shots(pool, per_label):
    seen, out = {}, []
    for text, label in pool:
        if seen.get(label, 0) < per_label:
            out.append((text, label))
            seen[label] = seen.get(label, 0) + 1
    return out
for text, label in shots(pool, 1):
    print(f'Review: {text}\nLabel: {label}')
print('Review: slow but works\nLabel:')`,
      output: "Review: great app\nLabel: pos\nReview: crashes daily\nLabel: neg\nReview: it is okay\nLabel: neu\nReview: slow but works\nLabel:",
      steps: ["One example is taken for each label.", "Each is written in the same layout.", "The new input follows that layout and stops where the answer should go.", "The model continues the pattern."] },
  practice: [
    { kind: "choice", prompt: "All your examples are labelled “positive”. What is the likely effect?",
      options: ["The model leans towards answering positive", "The model refuses to give any other label", "The model ignores all of the examples given", "The model asks you for negative examples"],
      answer: [0], why: "It copies the pattern in the examples." },
    { kind: "python", prompt: "Write `render(examples, new)`: `Q: x` / `A: y` lines for each example, then `Q: new` and `A:`, joined by newlines.",
      starter: r`def render(examples, new):
    return new`,
      solution: r`def render(examples, new):
    lines = []
    for x, y in examples:
        lines += [f'Q: {x}', f'A: {y}']
    lines += [f'Q: {new}', 'A:']
    return '\n'.join(lines)`,
      tests: r`assert render([('1+1', '2')], '2+2') == 'Q: 1+1\nA: 2\nQ: 2+2\nA:'
assert render([], 'x') == 'Q: x\nA:'` },
    { kind: "python", prompt: "This evaluation reuses inputs that are in the prompt. Return only the test cases whose input is not an example.", bug: true,
      starter: r`def clean_test(examples, tests):
    return tests`,
      solution: r`def clean_test(examples, tests):
    used = {x.strip().lower() for x, _ in examples}
    return [(x, y) for x, y in tests if x.strip().lower() not in used]`,
      tests: r`e = [('Love it', 'pos')]
t = [('love it ', 'pos'), ('bad', 'neg')]
assert clean_test(e, t) == [('bad', 'neg')]` },
  ],
  held: { kind: "python", prompt: "Write `nearest(pool, query, k)`: the k pool examples sharing the most words with the query, keeping pool order on ties.",
      starter: r`def nearest(pool, query, k):
    return pool[:k]`,
      solution: r`def nearest(pool, query, k):
    words = set(query.split())
    return sorted(pool, key=lambda e: -len(words & set(e[0].split())))[:k]`,
      tests: r`p = [('card declined', 'pay'), ('app crashes', 'bug'), ('card not charged', 'pay')]
assert nearest(p, 'card charged twice', 2) == [('card not charged', 'pay'), ('card declined', 'pay')]` },
  interview: [
    { q: "How do you choose few-shot examples for a classifier?",
      weak: "Take the first few rows.",
      strong: "Cover every label and the confusing boundaries, vary length and wording, verify them, keep them out of the test set, and compare the score with and without them.",
      points: ["coverage and edge cases", "variety", "kept out of tests"],
      followups: [["Accuracy rose on one class and fell on another.", "The examples shifted the balance; adjust the mix and recheck per class."], ["You have 50 labels.", "Retrieve the most relevant examples per input, or train a classifier."], ["Few-shot or fine-tuning?", "Few-shot first; fine-tune when the prompt grows costly and the pattern is stable with enough data."]] },
    { q: "Why can examples hurt?",
      weak: "They cannot.",
      strong: "The model imitates incidental features such as length or wording and may stop generalising to unlike inputs.",
      points: ["copies incidental patterns", "generalises less"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 5, Prompt Engineering: in-context learning", "date": "24 December 2026"},
});
