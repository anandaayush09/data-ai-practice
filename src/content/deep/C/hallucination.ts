import { d, r } from '../../schema';
export default d({
  teach: "A hallucination is a fluent answer that is false or unsupported. It follows from how models work: they produce likely text, and a likely sentence need not be true.\n\n### Where it happens most\nDetails that are rare in training data: exact figures, quotes, citations, names, dates, code for unfamiliar libraries, and questions built on a false premise.\n\n### Reducing it\n- **Give the source** and ask for answers from it only.\n- **Allow \"I don't know\"** and say when to use it.\n- Ask for **quotes or citations** to the passages, then check in code that they exist.\n- Use tools for arithmetic, dates and live data.\n- Keep the task narrow, and lower the temperature for factual work.\n\n### Catching it\nCheck claims against the source: numbers, names and quoted spans can be verified by code. A second model can judge whether each sentence is supported, and it can be wrong too. High-stakes output needs a person.\n\n### Measuring it\nBuild a set that includes questions with **no** answer in the material. Count unsupported claims and wrong refusals together; reducing one often raises the other.\n\n### Telling users\nShow sources, say what the system cannot do, and make correction easy.\n\nTreat each new failure as a test case. Add the question, the source and the right behaviour to the set, so that a later change to the prompt or the model cannot bring the same mistake back without being noticed.\n\n### Common mistakes\n- Promising it can be eliminated.\n- Trusting a citation without opening it.\n- Asking the model whether it was sure, and believing the reply.\n- Testing only answerable questions.",
  example: { kind: "python",
      code: r`source = 'Refunds are allowed within 30 days. A fee of 50 applies after 7 days.'
answer = ['Refunds are allowed within 30 days', 'A fee of 50 applies after 14 days', 'Refunds are paid in cash']
for claim in answer:
    words = [w for w in claim.split() if w.isdigit()]
    wrong = [w for w in words if w not in source]
    exact = claim in source
    print('quoted' if exact else 'check', wrong, '|', claim)`,
      output: "quoted [] | Refunds are allowed within 30 days\ncheck ['14'] | A fee of 50 applies after 14 days\ncheck [] | Refunds are paid in cash",
      steps: ["Each claim in an answer is compared with the source.", "An exact quote is supported.", "The number 14 is not in the source, so code can flag it.", "The last claim has no number and needs a meaning check."] },
  practice: [
    { kind: "choice", prompt: "Which change best reduces invented policy details in a support bot?",
      options: ["Retrieve the policy and answer only from it, or say it is not covered", "Tell the model in capital letters that it must never make things up", "Raise the temperature so that it considers more possible answers", "Ask it to rate its own confidence and show that figure to users"],
      answer: [0], why: "Supplying the source and a way out addresses the cause." },
    { kind: "python", prompt: "Write `bad_citations(answer, ids)`: the citation numbers like `[3]` in the answer that are not in `ids`, in order.",
      starter: r`import re

def bad_citations(answer, ids):
    return []`,
      solution: r`import re

def bad_citations(answer, ids):
    return [n for n in map(int, re.findall(r'\[(\d+)\]', answer)) if n not in ids]`,
      tests: r`assert bad_citations('a [1] b [4] c [2]', {1, 2}) == [4]
assert bad_citations('none', {1}) == []` },
    { kind: "python", prompt: "This quote check fails on harmless differences of case and spacing. Normalise both before comparing.", bug: true,
      starter: r`def quoted(quote, source):
    return quote in source`,
      solution: r`def quoted(quote, source):
    norm = lambda t: ' '.join(t.lower().split())
    return norm(quote) in norm(source)`,
      tests: r`assert quoted('Within  30 Days', 'Refunds within\n30 days only.')
assert not quoted('within 14 days', 'within 30 days')` },
  ],
  held: { kind: "python", prompt: "Write `rates(results)`: `results` holds `(answerable, replied, correct)`. Return `(made_up_rate, refused_rate)`: replies to unanswerable questions, and refusals of answerable ones.",
      starter: r`def rates(results):
    return 0, 0`,
      solution: r`def rates(results):
    no = [r for a, r, c in results if not a]
    yes = [r for a, r, c in results if a]
    return sum(no) / len(no), sum(not r for r in yes) / len(yes)`,
      tests: r`r = [(False, True, False), (False, False, True), (True, True, True), (True, False, False)]
assert rates(r) == (0.5, 0.5)` },
  interview: [
    { q: "A stakeholder asks for a guarantee of no hallucinations. What do you say?",
      weak: "Yes, with a good prompt.",
      strong: "No guarantee is honest. I explain where errors come from, offer grounding, citations, code checks and human review for risky actions, and give a measured error rate on an agreed test set.",
      points: ["no guarantee", "layers of defence", "measured rate"],
      followups: [["What rate is acceptable?", "It depends on the harm of one wrong answer; for high harm the model drafts and a person decides."], ["How do you measure it each week?", "Sample real conversations, label claims as supported or not, and track the rate."], ["A citation exists but does not support the claim.", "Check support, not just existence, with a grader and spot checks by people."]] },
    { q: "Does retrieval remove hallucination?",
      weak: "Yes.",
      strong: "It reduces it. The model can still misread, combine passages wrongly or answer when retrieval found nothing useful.",
      points: ["reduces only", "retrieval can fail"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 4, Evaluate AI Systems: factual consistency", "date": "24 December 2026"},
});
