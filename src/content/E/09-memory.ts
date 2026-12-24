import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Memory: short and long term",
  depth: "working",
  understand: {
    what: "Short-term memory is what is in the current context window. Long-term memory is stored outside and retrieved when relevant.",
    why: "Context is limited and costly, and users expect to be remembered.",
    how: "Trim or summarise old turns but keep the system message. Store durable facts with their source and time, and retrieve only the relevant ones.",
    when: "Long conversations and returning users.",
    misleads: "Saving everything makes retrieval noisy and keeps wrong or sensitive facts for ever.",
    code: r`def trim(messages, budget, size):
    system, rest = messages[:1], messages[1:]
    used, kept = size(system[0]), []
    for m in reversed(rest):
        if used + size(m) > budget:
            break
        kept.append(m)
        used += size(m)
    return system + kept[::-1]`,
  },
  practice: [{ kind: "python", prompt: "Write `trim(messages, budget)`: keep the first (system) message plus as many of the newest messages as fit, where a message costs `len(content)`. Keep their order, and do not skip over one that does not fit.",
    starter: r`def trim(messages, budget):
    return messages[-3:]`,
    solution: r`def trim(messages, budget):
    used = len(messages[0]["content"])
    kept = []
    for m in reversed(messages[1:]):
        used += len(m["content"])
        if used > budget:
            break
        kept.append(m)
    return messages[:1] + kept[::-1]`,
    tests: r`ms = [{"content": c} for c in ("sys", "aaaa", "bbbbbbbbbb", "cc", "dd")]
out = lambda b: [m["content"] for m in trim(ms, b)]
assert out(100) == [m["content"] for m in ms]
assert out(8) == ["sys", "cc", "dd"]
assert out(11) == ["sys", "cc", "dd"]
assert out(3) == ["sys"]` }],
  interview: [{ q: "How would you give an assistant memory across sessions?", weak: "Send the whole history every time.",
    strong: "Keep recent turns in context, summarise older ones, and store selected facts per user with source and timestamp. Retrieve by relevance, let newer facts replace older ones, and let the user see and delete what is stored. Access is scoped to that user.",
    points: ["short versus long term", "selective writing", "updates and deletion", "privacy and scoping"] }],
  apply: [["Customer support", "Remember past issues of one account."], ["Education", "Track which topics a learner struggles with."], ["Voice agents", "Keep a call's details while staying within budget."]],
  cards: [["What must be kept when trimming?", "The system message and the newest turns."], ["What should a stored memory carry?", "Its source, time and owner."]],
  more: "LangGraph docs: memory.",
});
