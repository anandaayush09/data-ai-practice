import { d, r } from '../../schema';
export default d({
  teach: "Sampling settings control how the next token is chosen from the probabilities.\n\n### Temperature\nScores are divided by the temperature before softmax. Low values sharpen the distribution, so the top token nearly always wins. High values flatten it, giving more variety and more mistakes. Zero is treated as always taking the top token.\n\n### Top-p and top-k\n**Top-k** keeps only the k most likely tokens. **Top-p**, or nucleus sampling, keeps the smallest set whose probabilities add up to at least p. Both cut off the long tail of unlikely words.\n\n### Choosing\n- Extraction, classification, code and tool calls: low temperature.\n- Brainstorming and varied writing: higher.\n- Change one of temperature or top-p at a time.\n\nSome newer models fix or restrict these settings, so read the model's documentation.\n\n### Determinism\nEven at temperature zero, two runs may differ slightly because of how the service computes and batches requests. Do not write tests that depend on an exact sentence; check properties of the answer.\n\n### Sampling several times\nAsking more than once and taking the majority answer can raise accuracy on reasoning tasks, at several times the cost.\n\n### Other limits\nA **maximum output** stops runaway replies, and **stop sequences** end the text at a marker. A reply cut at the maximum is incomplete, so check the stop reason.\n\nWrite the chosen settings down with the prompt version. A change of settings can alter behaviour as much as a change of wording, so both belong in the same review and the same evaluation run.\n\n### Common mistakes\n- Raising temperature to make answers more accurate.\n- Believing temperature zero means correct.\n- Ignoring a truncated reply.",
  example: { kind: "python",
      code: r`import math
scores = {'yes': 2.0, 'maybe': 1.0, 'no': 0.0}
for t in (0.5, 1.0, 2.0):
    exps = {w: math.exp(s / t) for w, s in scores.items()}
    total = sum(exps.values())
    print(f'T={t}', {w: round(e / total, 2) for w, e in exps.items()})`,
      output: "T=0.5 {'yes': 0.87, 'maybe': 0.12, 'no': 0.02}\nT=1.0 {'yes': 0.67, 'maybe': 0.24, 'no': 0.09}\nT=2.0 {'yes': 0.51, 'maybe': 0.31, 'no': 0.19}",
      steps: ["The same three scores are used each time.", "Each is divided by the temperature before softmax.", "At 0.5 the top word takes most of the probability.", "At 2.0 the three words are much closer."] },
  practice: [
    { kind: "choice", prompt: "You extract invoice numbers from documents. Which setting is sensible?",
      options: ["A low temperature, since there is one right answer", "A high temperature, so more candidates are explored", "A low maximum output of a single token per document", "A large top-k, so that rare tokens can be chosen"],
      answer: [0], why: "Variety only adds errors here." },
    { kind: "python", prompt: "Write `top_k(probs, k)`: keep the k largest and renormalise, returning a dict.",
      starter: r`def top_k(probs, k):
    return probs`,
      solution: r`def top_k(probs, k):
    keep = sorted(probs, key=probs.get, reverse=True)[:k]
    total = sum(probs[w] for w in keep)
    return {w: probs[w] / total for w in keep}`,
      tests: r`r = top_k({'a': 0.5, 'b': 0.3, 'c': 0.2}, 2)
assert set(r) == {'a', 'b'}
assert abs(r['a'] - 0.625) < 1e-9` },
    { kind: "python", prompt: "This top-p keeps only tokens whose running total stays **below** p, so it can return nothing. Include the token that reaches p.", bug: true,
      starter: r`def nucleus(probs, p):
    out, total = [], 0
    for word, pr in sorted(probs.items(), key=lambda t: -t[1]):
        total += pr
        if total < p:
            out.append(word)
    return out`,
      solution: r`def nucleus(probs, p):
    out, total = [], 0
    for word, pr in sorted(probs.items(), key=lambda t: -t[1]):
        out.append(word)
        total += pr
        if total >= p:
            break
    return out`,
      tests: r`assert nucleus({'a': 0.7, 'b': 0.2, 'c': 0.1}, 0.5) == ['a']
assert nucleus({'a': 0.5, 'b': 0.3, 'c': 0.2}, 0.8) == ['a', 'b']` },
  ],
  held: { kind: "python", prompt: "Write `majority(answers)`: the most frequent answer, the earliest one on a tie.",
      starter: r`def majority(answers):
    return answers[0]`,
      solution: r`def majority(answers):
    return max(answers, key=answers.count)`,
      tests: r`assert majority(['b', 'a', 'a']) == 'a'
assert majority(['b', 'a']) == 'b'` },
  interview: [
    { q: "Your tests fail randomly because the model’s wording changes. What do you do?",
      weak: "Set temperature to zero and compare strings.",
      strong: "Test properties instead of exact text: valid format, required facts, no forbidden content, a grader for meaning; lower the temperature and run several times to measure a pass rate.",
      points: ["check properties", "pass rate"],
      followups: [["Why can temperature zero still vary?", "Floating point and batching on the server can change which of two close tokens wins."], ["What pass rate is acceptable?", "It depends on the cost of a failure; I agree it beforehand and track it."], ["How do you keep the test suite cheap?", "Unit test code with a fake model, and run the real evaluation on a schedule."]] },
    { q: "Temperature against top-p?",
      weak: "They are the same thing.",
      strong: "Temperature reshapes all probabilities; top-p removes the tail and then samples from what is left. I tune one at a time.",
      points: ["reshape versus truncate", "one at a time"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 2, Understanding Foundation Models: sampling", "date": "24 December 2026"},
});
