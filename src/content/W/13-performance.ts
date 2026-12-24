import { c } from '../schema';
export default c({
  title: "Dashboard performance",
  depth: { da: "conceptual", ds: "awareness", ai: "awareness" },
  understand: {
    what: "Why a page is slow: model size, high-cardinality columns, heavy measures, many visuals, or a slow source.",
    why: "People stop using a report that takes half a minute.",
    when: "When a page lags, or before sharing a large model.",
    how: "Run Performance Analyzer to see which visual and query take time. Then remove unused columns, split date and time, use a star schema, and cut visuals on the page.",
    misleads: "Optimising the DAX of one measure does nothing when the time is in rendering twenty visuals. Measure before changing.",
  },
  practice: [
    { kind: "choice", prompt: "Which of these usually make an import model smaller?", options: ["Removing unused columns", "Splitting a timestamp into date and time", "Adding more calculated columns", "Duplicating the fact table per region"], answer: [0, 1], why: "Fewer columns and fewer distinct values compress better." },
  ],
  interview: [{ q: "A dashboard takes 40 seconds to open. What do you do?", weak: "Buy a bigger licence.",
    strong: "Measure with Performance Analyzer to see where time goes. Then fix the largest part: too many visuals, a heavy measure, a wide model or a slow DirectQuery source. I re-measure after each change.",
    points: ["measure first", "model, DAX, visuals, source", "re-measure"] }],
  apply: [["Logistics", "A tracking report over millions of rows."], ["Banking", "A risk page with many cards."], ["Healthcare", "A monthly review over years of visits."]],
  cards: [["Which tool times each visual?", "Performance Analyzer."], ["Why do high-cardinality columns cost memory?", "They compress poorly."]],
  more: "Microsoft Learn: Optimization guide for Power BI.",
});
