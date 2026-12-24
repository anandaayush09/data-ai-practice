import { c, r } from '../schema';
export default c({
  title: "RAG evaluation",
  depth: "working",
  understand: {
    what: "Measuring retrieval (did we find the right passages) and generation (is the answer correct and supported) separately.",
    why: "Without the split you cannot tell what to fix.",
    how: "Build questions with known source passages. Report recall@k and MRR for retrieval; correctness and faithfulness for answers; include questions with no answer.",
    when: "Before and after every change.",
    alternatives: "Tools such as RAGAS help, but check their scores against your own labels.",
    misleads: "Questions generated from a chunk tend to reuse its words and make retrieval look better than real users will find it.",
    code: r`recall@k = relevant found in top k / all relevant`,
  },
  practice: [
    { kind: "python", prompt: "Write `recall_at_k(retrieved, relevant, k)` and `mrr(results)` where `results` is a list of `(retrieved, relevant)` and each item scores 1/rank of the first relevant hit, or 0.",
      starter: r`def recall_at_k(retrieved, relevant, k):
    return 1.0
def mrr(results):
    return 1.0`,
      solution: r`def recall_at_k(retrieved, relevant, k):
    return len(set(retrieved[:k]) & set(relevant)) / len(set(relevant))
def mrr(results):
    total = 0
    for retrieved, relevant in results:
        total += next((1 / i for i, d in enumerate(retrieved, 1) if d in relevant), 0)
    return total / len(results)`,
      tests: r`assert recall_at_k(["a", "b", "c"], ["b", "z"], 2) == 0.5
assert recall_at_k(["a", "b"], ["b"], 1) == 0
assert mrr([(["a", "b"], ["b"]), (["c"], ["z"])]) == 0.25` },
  ],
  interview: [{ q: "How do you evaluate a RAG system?", weak: "I try some questions and see if they look right.",
    strong: "A labelled set from real questions, including unanswerable ones. Retrieval metrics first, then answer correctness, faithfulness and refusals, with error analysis on failures, run on every change.",
    points: ["separate stages", "real and unanswerable questions", "regression runs"] }],
  apply: [["Customer support", "Track answer quality per release."], ["Legal", "Recall of the right clause."], ["Developer tools", "Docs search quality."]],
  cards: [["recall@k measures?", "Share of relevant items in the top k."], ["Why include unanswerable questions?", "To test that it refuses."]],
  more: "Evals for AI Engineers: evaluating retrieval.",
});
