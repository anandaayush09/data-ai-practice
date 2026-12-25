import { c, r } from '../schema';
export default c({
  title: "Hyperparameter search",
  depth: "conceptual",
  understand: {
    what: "Trying settings chosen before training, such as depth or learning rate, by grid, random or Bayesian search.",
    why: "Defaults are decent; tuning adds a bit, at a cost.",
    when: "After data, features and validation are sound.",
    how: "Random or Bayesian search over sensible ranges, inside cross-validation, with a separate final test.",
    misleads: "The best of hundreds of trials is partly luck; its validation score is optimistic.",
    code: r`RandomizedSearchCV(model, space, n_iter=30, cv=5)`,
  },
  practice: [
    { kind: "choice", prompt: "After 200 trials the best cross-validation score is 0.87. What should you report?", options: ["The score of that model on data not used in the search", "0.87", "The average of the best scores across all two hundred trials"], answer: [0], why: "Selection makes the search score optimistic." },
  ],
  interview: [{ q: "Grid or random search?", weak: "Grid, because it is complete.",
    strong: "Random usually finds good settings with fewer trials because only a few parameters matter much. Bayesian search helps when each trial is expensive.",
    points: ["important parameters", "trial budget"] }],
  cards: [["Why is the best search score optimistic?", "It was selected for being high."], ["Usually more efficient than grid?", "Random search."]],
  more: "scikit-learn: Tuning hyper-parameters.",
});
