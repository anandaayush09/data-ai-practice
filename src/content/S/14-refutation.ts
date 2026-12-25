import { c } from '../schema';
export default c({
  title: "Refutation checks",
  depth: "conceptual",
  level: { da: 0 },
  understand: {
    what: "Trying to break your causal estimate: placebo treatments, outcomes that should not move, extra random covariates, subsets of data, and how strong a hidden confounder would need to be.",
    why: "A causal method always returns a number, whether or not its assumptions hold.",
    when: "Before reporting any effect from observational data.",
    how: "Run each check and report them beside the estimate. Libraries such as DoWhy automate several.",
    misleads: "Passing checks does not prove the assumptions; it only fails to disprove them.",
  },
  practice: [
    { kind: "choice", prompt: "You replace the treatment with random noise and still get a large effect. What does it mean?", options: ["Something is wrong with the method or data", "The real effect is very strong and safe to report", "Nothing, this is expected"], answer: [0], why: "A placebo treatment should show no effect." },
  ],
  interview: [{ q: "How do you defend a causal estimate from observational data?", weak: "The p-value is small.",
    strong: "I state the assumptions, show balance and overlap, run placebo and negative-control checks, try a second method, and say how large a hidden confounder would have to be to erase the effect.",
    points: ["assumptions", "placebo checks", "sensitivity"] }],
  cards: [["What should a placebo outcome show?", "No effect."], ["What does sensitivity analysis ask?", "How strong hidden confounding must be to change the conclusion."]],
  more: "Search: DoWhy refutation.",
});
