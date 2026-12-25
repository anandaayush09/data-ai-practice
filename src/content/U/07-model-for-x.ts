import { c } from '../schema';
export default c({
  title: "Build a model for X",
  depth: { da: "conceptual", ds: "working", ai: "working" },
  understand: {
    what: "Turning a business wish into a prediction problem: what is predicted, when, from what, who acts on it and how success is judged.",
    why: "Most failed models solved the wrong question.",
    how: "Name the decision, the unit, the label and its time window, what is known at prediction time, a simple baseline, the cost of each error, and how it will run and be checked.",
    when: "Before writing any model code, and in case interviews.",
    alternatives: "A rule or a report, which is often enough.",
    misleads: "Using information that only exists after the outcome gives a brilliant score that collapses in use. Predicting who will churn does not say who can be persuaded to stay.",
  },
  practice: [
    { kind: "case", prompt: "'Predict which customers will cancel their subscription.' Frame it.", steps: [
      { ask: "Define unit, label and timing.", model: "One active subscriber per month; label: cancels within the next 30 days; scored on the 1st using data up to the day before." },
      { ask: "What is the baseline, and what would leak?", model: "Baseline: flag those with no use in 14 days. Leakage: cancellation-page visits or refund records that happen as part of cancelling." },
      { ask: "How do you judge it?", model: "Precision and recall at the number of offers the team can send, then an experiment: does offering to the flagged group reduce cancellation against a held-out group?" },
    ] },
    { kind: "choice", prompt: "Which are leakage for a loan default model scored at application time?", options: ["Number of missed payments on this loan", "Collection calls on this loan", "Income the applicant stated on the form", "Past loans closed before applying"], answer: [0, 1], why: "Both only exist after the loan is given." },
  ],
  interview: [{ q: "We want a model to reduce churn. Where do you start?", weak: "I would try XGBoost on all the data.",
    strong: "With the decision: what will be done for a flagged customer and how many can be handled. Then label and timing, leakage, a simple baseline, a metric tied to that capacity, and an experiment to show the action helps.",
    points: ["decision and action", "label and timing", "baseline", "experiment"] }],
  apply: [["Healthcare", "Missed appointment reminders."], ["Logistics", "Likely late parcels."], ["Cybersecurity", "Alerts worth an analyst's time."]],
  cards: [["What must every feature satisfy?", "It is known at prediction time."], ["What comes before a complex model?", "A simple baseline."]],
  more: "Designing Machine Learning Systems: framing problems.",
});
