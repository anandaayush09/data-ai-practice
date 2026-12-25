import { d, r } from '../../schema';
export default d({
  teach: "AI output is fluent whether it is right or wrong, so how it reads tells you nothing. Verification means checking against something independent.\n\n### Match the check to the claim\n- **A number**: recompute it another way, or trace it to the source rows.\n- **A source**: open it and find the claim. A real document can be cited for something it does not say.\n- **Code**: run it on cases with known answers, including edge cases.\n- **A cause**, \"because of the price change\": ask what else changed and whether there was a comparison group.\n- **A summary**: sample the originals and look for what was left out.\n\n### Choose effort by risk\nAsk what happens if this is wrong. A draft email needs a read. A figure in a board report needs an independent recomputation. An action that changes money or data needs a person's approval.\n\n### What does not count\nAsking the same model \"are you sure?\", a second answer from the same prompt, or agreement between two tools fed the same wrong table.\n\n### Make it repeatable\nKeep a small set of questions with known answers and rerun it when the model, prompt or data changes. Record failures and add each one to the set.\n\n### Show your work\nSay what you checked and what you did not. \"The total matches finance; the explanation is untested\" is more useful than a confident paragraph.\n\n### Common mistakes\nChecking the easy parts and skipping the claim that drives the decision, and growing trusting after a run of correct answers.",
  example: { kind: "text",
      code: "An assistant reports: \"Revenue rose 12% in March because of the new pricing, according to the pricing memo.\"",
      output: "Checked: March net revenue is 8.4% above February from the finance table, not 12% (the 12% was gross, including a test account). The memo gives the launch date, 10 March, and says nothing about effect. Season: March was also higher than February last year. No group kept the old price, so the cause is not established. Report: \"Net revenue +8.4%; pricing may have contributed, not yet measured.\"",
      steps: ["Each claim is separated: a number, a source and a cause.", "The number is recomputed from the system of record and the gap explained.", "The source is opened and compared with what it was cited for.", "The causal claim is reduced to what the evidence supports, with what was not checked."] },
  practice: [
    { kind: "choice", prompt: "Which is an independent check of a total an assistant produced?",
      options: ["Recompute it from the source system with your own query", "Ask the assistant to confirm it", "Run the same prompt again", "Check that the sentence stating the total has no spelling errors"],
      answer: [0], why: "The check must not rely on the thing being checked." },
    { kind: "python", prompt: "Write `check(cases, answer)`: `cases` is a list of `(question, expected)`; return the questions where `answer(question)` differs by more than 0.01 or raises an error.",
      starter: r`def check(cases, answer):
    return []`,
      solution: r`def check(cases, answer):
    failed = []
    for question, expected in cases:
        try:
            if abs(answer(question) - expected) > 0.01:
                failed.append(question)
        except Exception:
            failed.append(question)
    return failed`,
      tests: r`table = {'a': 1.0, 'b': 2.5}
assert check([('a', 1), ('b', 2), ('c', 3)], lambda q: table[q]) == ['b', 'c']
assert check([], lambda q: 0) == []` },
    { kind: "python", prompt: "`unsupported(claims, source)` should return claims whose number does not appear in the source text. It matches parts of numbers, so \"12\" is found inside \"120\". Fix it; each claim is `(text, number)`.", bug: true,
      starter: r`def unsupported(claims, source):
    return [t for t, n in claims if str(n) not in source]`,
      solution: r`import re
def unsupported(claims, source):
    found = set(re.findall(r'\d+(?:\.\d+)?', source))
    return [t for t, n in claims if str(n) not in found]`,
      tests: r`src = 'Sales were 120 units, up 8.4 percent.'
assert unsupported([('a', 12), ('b', 120), ('c', 8.4), ('d', 4)], src) == ['a', 'd']` },
  ],
  held: { kind: "choice", prompt: "A chatbot will answer staff data questions. What should happen before launch?",
      options: ["Test it on a set of questions with verified answers, give it read-only access and show the query it used", "Ask it a few questions you know well, and launch if every one of the answers looks right", "Tell staff it can be wrong, launch to everyone, and fix the errors as they are reported", "Give it write access to a copy of the warehouse, so it can find and correct bad data before it answers"],
      answer: [0], why: "Measured accuracy, limited permissions and inspectable work." },
  interview: [
    { q: "How do you verify an AI-generated analysis?",
      weak: "I read it carefully.",
      strong: "I list its claims and rank them by how much the decision depends on them. Numbers I recompute, sources I open, code I run on known cases, causal claims I challenge. Then I say what was and was not checked.",
      points: ["separate claims", "independent checks", "state limits"],
      followups: [["There is no time to check everything.", "Check what drives the decision and label the rest as unverified."], ["Can a second model judge the first?", "It can screen many outputs, after I have measured how often it agrees with people; it is not proof for one important figure."], ["How do you know quality over time?", "A fixed set of known-answer cases rerun on every change, plus sampled human review."]] },
    { q: "What is a hallucination and how do you reduce its harm?",
      weak: "A rare bug that will be fixed.",
      strong: "Confident content not supported by facts or sources. Ground answers in retrieved documents, require checkable references, test on known cases and keep a person in the path for consequential actions.",
      points: ["unsupported but confident", "grounding and checks"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapters 3 and 4 on evaluation", "date": "24 December 2026"},
});
