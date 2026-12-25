import { c } from '../schema';
export default c({
  title: "Semantic layers",
  depth: "conceptual",
  understand: {
    what: "A layer that holds metric and dimension definitions once, and generates the query for whichever tool asks. MetricFlow powers the dbt Semantic Layer; a Power BI model plays a similar part inside Power BI.",
    why: "Every dashboard, notebook and AI assistant gets the same answer.",
    when: "Many tools or many people ask for the same metrics.",
    how: "Declare entities, dimensions and measures on top of clean models; consumers ask for a metric by name and grouping.",
    misleads: "It centralises a wrong definition just as well as a right one, and it does not fix bad source data.",
  },
  practice: [
    { kind: "choice", prompt: "Why does a semantic layer help an AI assistant that answers data questions?", options: ["It picks from defined metrics instead of inventing joins and filters", "It makes the assistant's answers correct in every case", "It removes any need to test the data, because the metrics are defined"], answer: [0], why: "Constraining the choice reduces errors; it does not remove them." },
  ],
  interview: [{ q: "What problem does a semantic layer solve?", weak: "It speeds up queries.",
    strong: "Metric logic copied into many dashboards drifts apart. A semantic layer defines it once and serves every tool, so changes happen in one place. It depends on well-modelled tables underneath.",
    points: ["one definition", "many consumers", "needs good models"] }],
  apply: [["Banking", "One definition of exposure."], ["Travel", "Bookings and cancellations across teams."], ["Voice agents", "One definition of a successful call."]],
  cards: [["What does a consumer ask a semantic layer for?", "A metric by name, grouped by dimensions."], ["Does it fix bad data?", "No."]],
  more: "dbt documentation: dbt Semantic Layer and MetricFlow.",
});
