import { c } from '../schema';
export default c({
  title: "Framing a model",
  depth: "working",
  understand: {
    what: "Deciding the prediction, the unit, the label and its window, the features available at that moment, the baseline, the metric and the action.",
    why: "A well-trained model for the wrong question is worthless.",
    how: "Write one sentence: 'At [time], for each [unit], predict [label over window] so that [who] can [action].' Then list costs of each error.",
    when: "Before any code.",
    alternatives: "Rules, heuristics or a report.",
    misleads: "A label that is easy to get (clicks) can stand in badly for what matters (satisfaction). Past decisions shape the labels, such as repayment known only for approved loans.",
  },
  practice: [
    { kind: "case", prompt: "'Use ML to reduce late deliveries.' Frame it.", steps: [
      { ask: "Write the one-sentence framing.", model: "When an order is placed, predict whether it will arrive more than 10 minutes after the promise, so dispatch can assign a closer rider or adjust the promise." },
      { ask: "Baseline and metric?", model: "Baseline: the current estimate plus the hour's average delay. Metric: recall at the number of orders dispatch can act on, plus the change in late share in a test." },
      { ask: "What data problem would you raise?", model: "Past interventions changed outcomes, and weather or traffic features must be the forecast known at order time, not what happened." },
    ] },
  ],
  interview: [{ q: "How do you decide whether a problem needs ML?", weak: "If there is data, use ML.",
    strong: "If a simple rule or report would do, I start there. ML fits when the pattern is too complex for rules, there is labelled history, errors are tolerable, and someone will act on the output.",
    points: ["simpler first", "labels and action", "cost of errors"] }],
  apply: [["Healthcare", "Which patients to remind."], ["Banking", "Which transactions to review."], ["Developer tools", "Which builds are likely to fail."]],
  cards: [["What must a label have?", "A definition and a time window."], ["What is survivorship in labels?", "Outcomes seen only for cases that past decisions allowed."]],
  more: "Designing Machine Learning Systems: framing.",
});
