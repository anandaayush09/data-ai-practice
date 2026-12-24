import { c, r } from '../schema';
export default c({
  title: "Hallucination",
  depth: "working",
  understand: {
    what: "Confident output that is false or unsupported.",
    why: "It is the main trust problem and cannot be removed entirely.",
    how: "Supply sources, allow 'I don't know', constrain formats, verify facts and references in code, and keep a person on high-risk outputs.",
    when: "Any factual use.",
    alternatives: "Deterministic lookup for facts that must be exact.",
    misleads: "A model's own statement of confidence is weak evidence.",
    code: r`if not supported(claim, sources): flag(claim)`,
  },
  practice: [
    { kind: "python", prompt: "Write `unsupported_numbers(answer, source)`: numbers that appear in the answer but not in the source (as strings, in order).",
      starter: r`def unsupported_numbers(answer, source):
    return []`,
      solution: r`import re
def unsupported_numbers(answer, source):
    pattern = r"\d+(?:\.\d+)?"
    known = set(re.findall(pattern, source))
    return [n for n in re.findall(pattern, answer) if n not in known]`,
      tests: r`assert unsupported_numbers("Refunds take 5 days and cost 99.", "Refunds take 5 days.") == ["99"]
assert unsupported_numbers("v 2.5", "version 2.5") == []` },
  ],
  interview: [{ q: "Can you eliminate hallucinations?", weak: "Yes, with a good prompt.",
    strong: "No. I reduce them with grounding and refusal, catch them with checks and judges, limit harm with design and human review, and measure the rate.",
    points: ["cannot eliminate", "reduce, detect, contain", "measure"] }],
  apply: [["Legal", "Verifying cited cases exist."], ["Healthcare", "Clinician review."], ["E-commerce", "Specs taken from the catalogue, not the model."]],
  cards: [["Best single reducer for factual answers?", "Grounding in retrieved sources with refusal."], ["How to check a cited reference?", "Look it up in code."]],
  more: "AI Engineering: hallucinations.",
});
