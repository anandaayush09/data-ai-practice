import { c, r } from '../schema';
export default c({
  title: "Golden datasets",
  depth: "working",
  understand: {
    what: "A fixed, reviewed set of inputs with what a good output must contain, used to score every version.",
    why: "Without it, 'it seems better' is the only measure.",
    how: "Start with a few dozen real cases, cover common, edge, adversarial and unanswerable ones, record why each is there, and add every production failure.",
    when: "Before tuning prompts or swapping models.",
    alternatives: "Live experiments, which are slower and riskier.",
    misleads: "A set written from imagination misses what users do. Tuning until the set passes overfits to it.",
    code: r`{"id": "refund-07", "input": "...", "must": ["5 days"], "must_not": ["guaranteed"], "tag": "policy"}`,
  },
  practice: [
    { kind: "python", prompt: "Write `by_tag(cases, passed)`: `cases` is a list of dicts with `id` and `tag`, `passed` a set of ids. Return `{tag: pass_rate}`.",
      starter: r`def by_tag(cases, passed):
    return {"all": len(passed) / len(cases)}`,
      solution: r`def by_tag(cases, passed):
    total, good = {}, {}
    for c in cases:
        total[c["tag"]] = total.get(c["tag"], 0) + 1
        good[c["tag"]] = good.get(c["tag"], 0) + (c["id"] in passed)
    return {t: good[t] / total[t] for t in total}`,
      tests: r`cs = [{"id": 1, "tag": "a"}, {"id": 2, "tag": "a"}, {"id": 3, "tag": "b"}]
assert by_tag(cs, {1, 3}) == {"a": 0.5, "b": 1.0}` },
  ],
  interview: [{ q: "How do you build an evaluation set for a new assistant?", weak: "Ask the model to generate test questions.",
    strong: "From real or realistic user inputs across the main tasks and the risky ones, with expected properties written by someone who knows the domain. It grows from production failures, and I report by category, not one average.",
    points: ["real inputs", "coverage and tags", "grows from failures"] }],
  apply: [["Customer support", "Past tickets with approved answers."], ["Healthcare", "Cases that must be escalated."], ["Legal", "Questions the documents cannot answer."]],
  cards: [["Why report by tag?", "An average hides a broken category."], ["Where do new cases come from?", "Production failures."]],
  more: "Evals for AI Engineers.",
});
