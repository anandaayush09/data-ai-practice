import { c, r } from '../schema';
export default c({
  title: "Fine-tuned encoders",
  depth: "working",
  understand: {
    what: "Taking a pretrained encoder such as a BERT-family model and training a small task head, often the whole model, on your labels.",
    why: "Fast, cheap and accurate for classification at volume.",
    how: "Split first, start from a frozen encoder, then unfreeze with a small learning rate, watch validation, compare with TF-IDF and an LLM.",
    when: "A fixed label set and thousands of examples.",
    misleads: "A high score on a random split can collapse on new kinds of text.",
  },
  practice: [
    { kind: "python", prompt: "Write `macro_f1(y_true, y_pred)` for checking a classifier across classes.", 
      starter: r`def macro_f1(y_true, y_pred):
    return sum(t == p for t, p in zip(y_true, y_pred)) / len(y_true)`,
      solution: r`def macro_f1(y_true, y_pred):
    scores = []
    for c in sorted(set(y_true)):
        tp = sum(t == c and p == c for t, p in zip(y_true, y_pred))
        fp = sum(t != c and p == c for t, p in zip(y_true, y_pred))
        fn = sum(t == c and p != c for t, p in zip(y_true, y_pred))
        scores.append(2 * tp / (2 * tp + fp + fn) if tp else 0)
    return sum(scores) / len(scores)`,
      tests: r`assert abs(macro_f1([0] * 9 + [1], [0] * 10) - (18 / 19) / 2) < 1e-9
assert macro_f1([0, 1], [0, 1]) == 1` },
  ],
  interview: [{ q: "Fine-tuned encoder or LLM prompt for intent classification?", weak: "The LLM, it is smarter.",
    strong: "At high volume with fixed labels the encoder is usually far cheaper and faster; the LLM wins with few labels or changing classes. I compare both on the same test set.",
    points: ["volume and cost", "labels available", "same test set"] }],
  apply: [["Banking", "Intent detection."], ["Customer support", "Urgency labels."], ["Healthcare", "Sorting clinical messages."]],
  cards: [["Why a small learning rate?", "To avoid destroying pretrained weights."], ["Freeze first for what?", "A quick, safe baseline."]],
  more: "Hands-On Large Language Models: fine-tuning representation models.",
});
