import { c, r } from '../schema';
export default c({
  title: "Code checks",
  depth: "working",
  understand: {
    what: "Deterministic tests of outputs: valid JSON, required fields, allowed values, citations present, no leaked secrets.",
    why: "Cheap, fast and reliable; use them wherever a rule can decide.",
    how: "Parse, validate against a schema, and assert rules. Return which rule failed.",
    when: "Format, safety rules and exact facts.",
    alternatives: "LLM judges for qualities a rule cannot express.",
    misleads: "Keyword checks pass wrong answers that contain the word, and fail right ones that phrase it differently.",
    code: r`data = json.loads(out); assert data["priority"] in {"low", "high"}`,
  },
  practice: [
    { kind: "python", prompt: "Write `problems(text)` for a support triage reply: it must be a JSON object with `priority` in `low|medium|high` and a non-empty string `reason`. Return a list of problems (empty if valid).",
      starter: r`def problems(text):
    return []`,
      solution: r`import json
def problems(text):
    try:
        d = json.loads(text)
    except ValueError:
        return ["not json"]
    if not isinstance(d, dict):
        return ["not an object"]
    out = []
    if d.get("priority") not in ("low", "medium", "high"):
        out.append("priority")
    if not isinstance(d.get("reason"), str) or not d["reason"].strip():
        out.append("reason")
    return out`,
      tests: r`assert problems('{"priority": "high", "reason": "outage"}') == []
assert problems('hello') == ["not json"]
assert problems('[1]') == ["not an object"]
assert problems('{"priority": "urgent", "reason": " "}') == ["priority", "reason"]` },
  ],
  interview: [{ q: "What would you check with code rather than a model?", weak: "Nothing, the judge can do it all.",
    strong: "Anything with a definite answer: schema, allowed values, length, presence of citations and that they exist, forbidden content patterns, tool arguments. It is cheaper and repeatable.",
    points: ["deterministic where possible", "examples"] }],
  apply: [["Banking", "No account numbers in replies."], ["Travel", "Dates in the future."], ["Recruiting", "Required fields extracted."]],
  cards: [["First choice: rule or judge?", "A rule, when it can decide."], ["Weakness of keyword checks?", "They ignore meaning."]],
  more: "Evals for AI Engineers: code-based evaluators.",
});
