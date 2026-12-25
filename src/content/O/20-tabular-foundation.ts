import { c } from '../schema';
export default c({
  title: "Tabular foundation models",
  depth: "awareness",
  understand: {
    what: "Pretrained models such as TabPFN that predict on a new table with little or no training or tuning.",
    misleads: "The idea started with small tables; newer versions accept far larger ones. Check the size limits, the licence of the model weights, speed at prediction time and whether your data may be sent to a hosted service.",
  },
  interview: [{ q: "Would you use TabPFN in production?", weak: "Yes, it is newer so it is better.",
    strong: "I would try it as a benchmark against boosting on my own data, then weigh latency, size limits, licence, explainability and data rules before using it.",
    points: ["benchmark first", "operational limits"] }],
  cards: [["Where did tabular foundation models first stand out?", "On small datasets."]],
  more: "Search: TabPFN paper.",
});
