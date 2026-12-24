import { c } from '../schema';
export default c({
  title: "Tabular foundation models",
  depth: "awareness",
  understand: {
    what: "Pretrained models such as TabPFN that predict on a new small table with little or no training or tuning.",
    misleads: "Strong results are mostly on small datasets; check size limits, licence, speed at prediction time and whether your data may be sent to a hosted service.",
  },
  interview: [{ q: "Would you use TabPFN in production?", weak: "Yes, it is newer so it is better.",
    strong: "I would try it as a benchmark on small tables against boosting, then weigh latency, limits, licence, explainability and data rules before using it.",
    points: ["benchmark first", "operational limits"] }],
  cards: [["Where do tabular foundation models tend to do well?", "Small datasets."]],
  more: "Search: TabPFN paper.",
});
