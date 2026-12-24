import { c } from '../schema';
export default c({
  title: "Batch and online pipelines",
  depth: "conceptual",
  understand: {
    what: "Batch scores many rows on a schedule; online scores one request at a time.",
    why: "The choice sets cost, freshness and complexity.",
    how: "Batch: scheduled job writes predictions to a table. Online: a service computes features and predicts within a latency budget.",
    when: "Batch when yesterday is fresh enough; online when the answer depends on what just happened.",
    misleads: "Features computed one way in training and another way in serving silently degrade the model.",
  },
  interview: [{ q: "Batch or real-time for churn scores?", weak: "Real-time, because it is more modern.",
    strong: "Batch: churn changes slowly and the campaign runs weekly. It is cheaper and easier to check. I would go online only if the action must happen during the session.",
    points: ["freshness need", "cost and simplicity", "training-serving consistency"] }],
  cards: [["What is training-serving skew?", "Features differ between training and serving."], ["Default choice if unsure?", "Batch."]],
  more: "Designing Machine Learning Systems: deployment.",
});
