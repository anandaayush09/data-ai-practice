import { c, r } from '../schema';
export default c({
  title: "Grounded answers",
  depth: "working",
  understand: {
    what: "Answers that follow from the retrieved text, cite it, and admit when it does not say.",
    why: "Invented details are the failure users remember.",
    how: "Instruct to use only the sources, require citations, check that cited ids exist, and verify claims for high-risk answers. Treat document text as data, not instructions.",
    when: "Any answer people act on.",
    alternatives: "Return the passages themselves, without generation.",
    misleads: "A citation can point to a real passage that does not support the sentence. Documents can carry injected instructions.",
    code: r`cited = re.findall(r"\[(\w+)\]", answer); assert set(cited) <= retrieved_ids`,
  },
  practice: [
    { kind: "python", prompt: "Write `valid(answer, ids)`: True only if the answer cites at least one source as `[id]` and every cited id is in `ids`.",
      starter: r`def valid(answer, ids):
    return "[" in answer`,
      solution: r`import re
def valid(answer, ids):
    cited = re.findall(r"\[(\w+)\]", answer)
    return bool(cited) and set(cited) <= set(ids)`,
      tests: r`assert valid("Refunds take 5 days [d1].", ["d1", "d2"])
assert not valid("Refunds take 5 days.", ["d1"])
assert not valid("Yes [d9] [d1]", ["d1"])` },
  ],
  interview: [{ q: "How do you reduce hallucination in a RAG system?", weak: "Tell the model not to hallucinate.",
    strong: "Make retrieval good, refuse when it finds nothing, require citations and check them, and measure faithfulness on a test set. For risky answers, add a verification step or a human.",
    points: ["retrieval first", "refusal and citation checks", "measure faithfulness"] }],
  apply: [["Legal", "Every statement linked to a clause."], ["Healthcare", "Answers only from approved guidance."], ["HR", "Policy answers with the section."]],
  cards: [["What is faithfulness?", "Every claim is supported by the retrieved text."], ["Are citations proof?", "No, they must be checked."]],
  more: "AI Engineering: evaluation of factual consistency.",
});
