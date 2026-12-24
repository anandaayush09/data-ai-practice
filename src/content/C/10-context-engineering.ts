import { c, r } from '../schema';
export default c({
  title: "Context engineering",
  depth: "working",
  understand: {
    what: "Deciding what goes into the model's context at each step: instructions, memory, retrieved text, tool results.",
    why: "Quality depends more on the right information than on wording.",
    how: "Select by relevance, compress old history and large tool results, isolate sub-tasks, and keep stable content first so it can be cached.",
    when: "Agents and long conversations.",
    alternatives: "Stuffing everything into a large window.",
    misleads: "More context can reduce quality when it adds distracting or conflicting material.",
    code: r`context = system + memory_for(user) + retrieve(task) + summary(old) + recent`,
  },
  practice: [
    { kind: "python", prompt: "Write `fit(items, budget)`: items are `(priority, tokens, text)`. Add them from highest priority (stable for ties) while they fit, skipping ones that do not. Return the chosen texts in the original order.",
      starter: r`def fit(items, budget):
    return [t for _, _, t in items]`,
      solution: r`def fit(items, budget):
    chosen, used = set(), 0
    for i in sorted(range(len(items)), key=lambda i: -items[i][0]):
        if used + items[i][1] <= budget:
            used += items[i][1]
            chosen.add(i)
    return [items[i][2] for i in sorted(chosen)]`,
      tests: r`it = [(3, 10, "sys"), (1, 50, "old"), (2, 30, "docs"), (3, 10, "question")]
assert fit(it, 55) == ["sys", "docs", "question"]
assert fit(it, 70) == ["sys", "old", "question"] or fit(it, 70) == ["sys", "docs", "question"]` },
  ],
  interview: [{ q: "What is context engineering?", weak: "Writing longer prompts.",
    strong: "Managing the information a model sees: choosing, ordering, compressing and isolating it per step, with evaluation to show which parts help.",
    points: ["select, compress, isolate", "order and caching", "measure"] }],
  apply: [["Developer tools", "Only the files relevant to a bug."], ["Customer support", "Order history for this customer."], ["Legal", "The clauses in question."]],
  cards: [["Why put stable content first?", "Prompt caches match on a shared prefix."], ["What to do with a huge tool result?", "Filter or summarise it."]],
  more: "AI Engineering: context construction.",
});
