import { d, r } from '../../schema';
export default d({
  teach: "Evaluate retrieval and generation **separately**, or a bad score tells you nothing about what to fix.\n\n### Build the set\nReal questions, each with the passages that answer it and ideally a reference answer. Include follow-ups, identifiers and questions with no answer. Fifty good ones beat a thousand generated ones you never read.\n\n### Retrieval measures\n- **Recall at k**: share of the needed passages found in the top k. The most important, since what is missing cannot be used.\n- **Precision at k**: share of the returned passages that are relevant.\n- **MRR**: one over the position of the first relevant result, averaged.\n- **nDCG**: rewards relevant results higher up, with graded relevance.\n\n### Answer measures\n- **Faithfulness**: is every claim supported by the retrieved text?\n- **Relevance**: does it answer what was asked?\n- **Correctness**: does it agree with the reference?\n- Refusals on unanswerable questions, and wrong refusals on answerable ones.\n\nA model can be used as a judge. Check it against your own labels on a sample before trusting it, and keep its rubric specific.\n\n### In production\nTrack no-result rates, thumbs down, follow-up rephrasings, latency and cost. Turn failures into new test cases.\n\nRecord the version of the documents, the index settings, the prompt and the model with every run. A score without them cannot be compared with the next one, and an unexplained change in quality becomes very hard to trace back to its cause.\n\n### Common mistakes\n- One overall score.\n- Test questions written from the chunks, which are too easy.\n- Never measuring unanswerable cases.\n- Changing the set between comparisons.",
  example: { kind: "python",
      code: r`runs = [(['a', 'b', 'c'], {'a'}), (['d', 'e', 'f'], {'e', 'z'}), (['g', 'h', 'i'], {'x'})]
recall = rr = 0
for got, need in runs:
    hit = [d for d in got if d in need]
    r = len(hit) / len(need)
    first = next((i for i, d in enumerate(got, 1) if d in need), 0)
    recall += r
    rr += 1 / first if first else 0
    print(got, 'recall', r, 'first relevant at', first or '-')
print('mean recall', round(recall / 3, 2), 'MRR', round(rr / 3, 2))`,
      output: "['a', 'b', 'c'] recall 1.0 first relevant at 1\n['d', 'e', 'f'] recall 0.5 first relevant at 2\n['g', 'h', 'i'] recall 0.0 first relevant at -\nmean recall 0.5 MRR 0.5",
      steps: ["Each question has the passages that should be found.", "Recall is the share of those found.", "The reciprocal rank rewards finding one early.", "The third question failed completely, which the averages reflect."] },
  practice: [
    { kind: "choice", prompt: "Recall at 5 is high but answers are often unsupported. Where do you work next?",
      options: ["On generation, since the needed text is being retrieved", "On the embedding model, to retrieve still more passages", "On chunk size, since retrieval is what is clearly failing", "On the index settings, to make the search run faster"],
      answer: [0], why: "The split between stages tells you." },
    { kind: "python", prompt: "Write `precision_at_k(retrieved, relevant, k)`.",
      starter: r`def precision_at_k(retrieved, relevant, k):
    return 0`,
      solution: r`def precision_at_k(retrieved, relevant, k):
    return sum(d in relevant for d in retrieved[:k]) / k`,
      tests: r`assert precision_at_k(['a', 'b', 'c'], {'a', 'c'}, 2) == 0.5
assert precision_at_k(['a'], {'a'}, 4) == 0.25` },
    { kind: "python", prompt: "This MRR takes the position of the **last** relevant result. Use the first.", bug: true,
      starter: r`def rr(results, relevant):
    score = 0
    for i, d in enumerate(results, 1):
        if d in relevant:
            score = 1 / i
    return score`,
      solution: r`def rr(results, relevant):
    for i, d in enumerate(results, 1):
        if d in relevant:
            return 1 / i
    return 0`,
      tests: r`assert rr(['x', 'a', 'b'], {'a', 'b'}) == 0.5
assert rr(['x'], {'a'}) == 0` },
  ],
  held: { kind: "python", prompt: "Write `judge_agreement(judge, human)`: the share of cases where the two labels match.",
      starter: r`def judge_agreement(judge, human):
    return 1.0`,
      solution: r`def judge_agreement(judge, human):
    return sum(a == b for a, b in zip(judge, human)) / len(human)`,
      tests: r`assert judge_agreement([1, 1, 0, 0], [1, 0, 0, 0]) == 0.75` },
  interview: [
    { q: "How do you evaluate a RAG system?",
      weak: "Ask a few questions and see.",
      strong: "A fixed set of real questions with their passages; retrieval measured by recall and ranking; answers by faithfulness, relevance and correctness, with refusals; a judge validated against human labels; then monitoring in production.",
      points: ["separate stages", "fixed set", "validated judge"],
      followups: [["No labelled data exists.", "Label fifty from logs or with a subject expert; generate drafts only as a start and review them."], ["The judge and your labels disagree often.", "Sharpen the rubric, give examples, split it into yes or no questions and re-check."], ["What gates a release?", "No drop on the key measures and no new failure on a small critical set."]] },
    { q: "Recall or precision for retrieval?",
      weak: "Precision only.",
      strong: "Recall first, because a missing passage cannot be recovered; then precision and order, which affect cost and distraction.",
      points: ["recall first", "then precision"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 4, Evaluate AI Systems", "date": "24 December 2026"},
});
