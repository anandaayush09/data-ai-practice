import { c } from '../schema';
export default c({
  title: "Feedback loops",
  depth: "conceptual",
  understand: {
    what: "Turning production signals and corrections into better test cases, prompts, retrieval or training data.",
    why: "It is how the system improves instead of drifting.",
    when: "Once there is real usage.",
    how: "Capture ratings, edits and escalations with the trace; review; add confirmed failures to the eval set; only then change the system.",
    misleads: "Learning only from what was shown reinforces existing choices, and raw feedback can be noisy or gamed.",
  },
  practice: [
    { kind: "choice", prompt: "Which is the safest use of thumbs-down data?", options: ["Review a sample, confirm real failures, add them to the eval set", "Fine-tune the model directly on every answer that a user has rated down", "Delete the low-rated answers from logs"], answer: [0], why: "Ratings are noisy; confirm before acting." },
  ],
  interview: [{ q: "How does your system get better after launch?", weak: "The model learns by itself.",
    strong: "Signals and corrections are captured with traces, reviewed, turned into test cases and fixes, and released through the same evaluation gate.",
    points: ["capture with context", "review", "gate"] }],
  cards: [["Where should a confirmed failure go first?", "Into the evaluation set."], ["What is a degenerate feedback loop?", "The system's outputs shape the data that then reinforces them."]],
  more: "Designing Machine Learning Systems: continual learning.",
});
