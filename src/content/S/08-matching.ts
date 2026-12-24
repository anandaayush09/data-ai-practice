import { c } from '../schema';
export default c({
  title: "Matching",
  depth: "conceptual",
  level: { da: 0 },
  understand: {
    what: "Pairing each treated unit with similar untreated ones and comparing their outcomes.",
    why: "It imitates a comparison of like with like when nobody was randomised.",
    when: "Treatment was chosen, and you measured the things that drove the choice.",
    how: "Choose pre-treatment variables, match on them or a score, check balance afterwards, then compare outcomes.",
    alternatives: "Weighting, regression adjustment.",
    misleads: "It only balances what you measured. Dropping unmatched units changes who the estimate applies to.",
  },
  practice: [
    { kind: "choice", prompt: "After matching, what do you check before reading the effect?", options: ["That covariates are balanced between the groups", "That the outcome differs", "That all treated units were kept, even without a near match"], answer: [0], why: "Balance is what matching is for; looking at the outcome first invites tweaking." },
  ],
  interview: [{ q: "When would you use matching instead of an experiment?", weak: "When it is easier.",
    strong: "When randomising is impossible or already past, and I have good pre-treatment data on why units got the treatment. I state that hidden confounding can still bias it.",
    points: ["no randomisation", "measured drivers", "limitation"] }],
  cards: [["What can matching not fix?", "Unmeasured confounders."], ["What do you inspect after matching?", "Covariate balance."]],
  more: "Search: Causal Inference for the Brave and True: matching.",
});
