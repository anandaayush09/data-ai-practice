import { c, r } from '../schema';
export default c({
  title: "Context windows",
  depth: "working",
  understand: {
    what: "The most tokens a model can consider at once: instructions, history, documents and the answer.",
    why: "Exceeding it fails or drops content; filling it raises cost and can bury the important part.",
    how: "Budget space for each part, keep the system prompt and recent turns, summarise or drop older ones.",
    when: "Chat, long documents, agents.",
    alternatives: "Retrieval instead of pasting everything; splitting the task.",
    misleads: "Fitting in the window is not the same as being used well; models can miss details in the middle of long inputs.",
    code: r`room = window - reserved_output - tokens(system)`,
  },
  practice: [
    { kind: "python", prompt: "Write `trim(messages, budget, count)`: keep the first message (system) and as many of the latest messages as fit in `budget` (using `count(m)`), in order.",
      starter: r`def trim(messages, budget, count):
    return messages`,
      solution: r`def trim(messages, budget, count):
    system, rest = messages[0], messages[1:]
    used, keep = count(system), []
    for m in reversed(rest):
        if used + count(m) > budget:
            break
        used += count(m)
        keep.append(m)
    return [system] + keep[::-1]`,
      tests: r`assert trim(["sys", "aaaa", "bb", "c"], 6, len) == ["sys", "bb", "c"]
assert trim(["sys", "aaaa"], 3, len) == ["sys"]
assert trim(["s", "a", "b"], 100, len) == ["s", "a", "b"]` },
  ],
  interview: [{ q: "A long chat starts forgetting instructions. Why, and what do you do?", weak: "Use a bigger model.",
    strong: "Older content is truncated or drowned. Keep instructions pinned, summarise old turns, store facts separately and retrieve them, and measure on long conversations.",
    points: ["truncation and position", "summarise and pin", "test long chats"] }],
  apply: [["Customer support", "Long ticket threads."], ["Developer tools", "Large codebases."], ["Healthcare", "Long patient histories."]],
  cards: [["What shares the window with your prompt?", "The answer being generated."], ["Name two ways to fit more.", "Summarise old turns, retrieve only what is relevant."]],
  more: "AI Engineering: context.",
});
