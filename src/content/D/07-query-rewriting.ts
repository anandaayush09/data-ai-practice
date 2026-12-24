import { c, r } from '../schema';
export default c({
  title: "Query rewriting",
  depth: "working",
  understand: {
    what: "Changing the user's question before retrieval: resolving 'it', expanding, splitting into sub-questions.",
    why: "Follow-ups and vague questions retrieve badly as written.",
    how: "Use the conversation to make a standalone question; split comparisons into parts; keep the original as one of the queries.",
    when: "Chat interfaces and multi-part questions.",
    alternatives: "Ask the user to clarify.",
    misleads: "A rewrite can change the meaning, and each extra step adds latency.",
    code: r`standalone = llm(f"Rewrite the last question to stand alone.\n{history}")`,
  },
  practice: [
    { kind: "python", prompt: "Write `queries(question, history, rewrite)`: always include the question; if there is history, also include `rewrite(history, question)`, unless it is empty or the same text.",
      starter: r`def queries(question, history, rewrite):
    return [rewrite(history, question)]`,
      solution: r`def queries(question, history, rewrite):
    out = [question]
    if history:
        new = rewrite(history, question).strip()
        if new and new != question:
            out.append(new)
    return out`,
      tests: r`rw = lambda h, q: "refund time for shoes"
assert queries("how long?", [], rw) == ["how long?"]
assert queries("how long?", ["refund for shoes"], rw) == ["how long?", "refund time for shoes"]
assert queries("how long?", ["x"], lambda h, q: "  ") == ["how long?"]` },
  ],
  interview: [{ q: "A follow-up 'and for international?' returns junk. Why?", weak: "The model is bad at follow-ups.",
    strong: "Retrieval sees only those words. I rewrite it into a standalone question using the history before searching, and log both so I can check the rewrites.",
    points: ["retrieval lacks context", "standalone rewrite", "log it"] }],
  apply: [["Voice agents", "Short spoken follow-ups."], ["Travel", "'What about next week?'"], ["Banking", "'And for joint accounts?'"]],
  cards: [["What is a standalone question?", "One that makes sense without the history."], ["Why keep the original query?", "A bad rewrite cannot then lose it."]],
  more: "Hands-On RAG: query transformations.",
});
