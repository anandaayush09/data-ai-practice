import { c } from '../schema';
export default c({
  title: "Synthetic control",
  depth: "conceptual",
  level: { da: 0 },
  understand: {
    what: "Building a comparison for one treated unit as a weighted mix of untreated units that tracked it closely before the change.",
    why: "No single region may be a good match, but a blend can be.",
    when: "One or few treated units with a long history before the change.",
    how: "Choose weights to fit the pre-period, then read the gap afterwards. Repeat on untreated units as placebos to judge whether the gap is unusual.",
    misleads: "A poor pre-period fit makes the gap meaningless, and spillover into donor units hides the effect.",
  },
  practice: [
    { kind: "choice", prompt: "Which result should make you distrust a synthetic control estimate?", options: ["The synthetic series does not follow the real one before the change", "Placebo runs on untreated cities show gaps as large", "The weights on the untreated cities are not all equal to one another"], answer: [0, 1], why: "Fit before the change and placebo gaps are the two basic checks. Unequal weights are normal." },
  ],
  interview: [{ q: "What is synthetic control?", weak: "A fake control group made of simulated users.",
    strong: "A weighted combination of real untreated units chosen to reproduce the treated unit's past. The later difference estimates the effect, checked with placebo tests.",
    points: ["weighted donors", "pre-period fit", "placebo"] }],
  cards: [["What are the weights chosen to match?", "The treated unit before the change."], ["What is a placebo test here?", "Applying the method to an untreated unit."]],
  more: "Search: Abadie synthetic control.",
});
