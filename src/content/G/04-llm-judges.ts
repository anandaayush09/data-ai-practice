import { c, r } from '../schema';
export default c({
  title: "LLM judges",
  depth: "working",
  understand: {
    what: "A model prompted to grade another output against one clear criterion.",
    why: "Qualities such as faithfulness or tone cannot be checked by rules.",
    how: "One criterion per judge, pass or fail with a definition and examples of each, ask for a short reason, and give it the context it needs.",
    when: "Subjective or meaning-based checks at scale.",
    alternatives: "Human review; code checks.",
    misleads: "A 1 to 5 score drifts and hides disagreement. Judges can favour long or confident answers, and can be swayed by text inside what they grade.",
    code: r`Return JSON {"reason": "...", "verdict": "pass" | "fail"}`,
  },
  practice: [
    { kind: "python", prompt: "Write `judge(answer, source, llm)`: call `llm(prompt)` with both texts and parse its JSON verdict. Return True or False, and None if the reply is not valid JSON with verdict `pass` or `fail`.",
      starter: r`def judge(answer, source, llm):
    return "pass" in llm(answer)`,
      solution: r`import json
def judge(answer, source, llm):
    reply = llm(f"Is every claim in the answer supported by the source? Reply with JSON {{\"reason\": str, \"verdict\": \"pass\"|\"fail\"}}.\nSOURCE:\n{source}\nANSWER:\n{answer}")
    try:
        v = json.loads(reply)["verdict"]
    except (ValueError, KeyError, TypeError):
        return None
    return {"pass": True, "fail": False}.get(v)`,
      tests: r`seen = []
def fake(v):
    def f(p):
        seen.append(p); return v
    return f
assert judge("A1", "S1", fake('{"reason": "", "verdict": "pass"}')) is True
assert "A1" in seen[0] and "S1" in seen[0]
assert judge("a", "s", fake('{"verdict": "fail"}')) is False
assert judge("a", "s", fake('I would say pass')) is None
assert judge("a", "s", fake('{"verdict": "maybe"}')) is None` },
  ],
  interview: [{ q: "How do you write a good LLM judge?", weak: "Ask it to rate the answer out of 10.",
    strong: "One narrow question with pass or fail, clear definitions with borderline examples, reason before verdict, structured output, and then validation against human labels before trusting it.",
    points: ["single criterion, binary", "examples", "validate against humans"] }],
  apply: [["Customer support", "Did it answer the question asked?"], ["Healthcare", "Did it advise escalation when required?"], ["Company knowledge search", "Is every claim supported?"]],
  cards: [["Why pass or fail rather than 1 to 5?", "Clearer definition and more consistent."], ["What must happen before using a judge?", "Compare it with human labels."]],
  more: "Evals for AI Engineers: LLM-as-judge.",
});
