import { c } from '../schema';
export default c({
  title: "Doubly robust estimation",
  depth: "conceptual",
  level: { da: 0 },
  understand: {
    what: "Combining a model of the outcome with a model of treatment probability, so the estimate is consistent if either one is right.",
    why: "It gives some protection against getting one model wrong.",
    when: "Observational effects with many covariates; the basis of double machine learning.",
    how: "Predict the outcome with and without treatment, then correct those predictions using propensity-weighted residuals.",
    misleads: "If both models are wrong it can be badly off, and it still assumes no unmeasured confounding.",
  },
  practice: [
    { kind: "choice", prompt: "What does 'doubly robust' promise?", options: ["Consistency if either the outcome model or the propensity model is correct", "No bias at all, even from confounders that were never measured or recorded", "Valid results with no overlap"], answer: [0], why: "It protects against one model being wrong, not against missing variables or lack of overlap." },
  ],
  interview: [{ q: "Why use a doubly robust estimator?", weak: "It is twice as accurate.",
    strong: "It uses both an outcome and a treatment model and stays consistent if one of them is right, and it works well with flexible learners when fitted on separate folds. It does not remove hidden confounding.",
    points: ["two models", "one can be wrong", "assumptions remain"] }],
  cards: [["Which two models?", "Outcome and treatment probability."], ["Does it handle unmeasured confounders?", "No."]],
  more: "Search: augmented inverse probability weighting.",
});
