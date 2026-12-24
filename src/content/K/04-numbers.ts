import { c } from '../schema';
export default c({
  title: "Numbers you can defend",
  depth: "working",
  understand: {
    what: "Metrics you can explain: how measured, on what data, against what baseline.",
    why: "A number you cannot explain damages everything else.",
    how: "For each number keep the definition, sample, baseline, method and limits.",
    when: "Before putting a number on a resume.",
    misleads: "Percent improvement from a tiny base, or measured on training data, collapses under one question.",
  },
  practice: [
    { kind: "story", prompt: "Take one number from your resume and write its evidence.", tips: ["Exact definition", "Baseline", "Size of the sample", "One honest limit"] },
  ],
  interview: [{ q: "How did you get that 30 percent?", weak: "It felt about right.",
    strong: "The definition, the baseline, the test set and its size, how it was run, and what the number does not show.",
    points: ["definition and baseline", "method", "limits"] }],
  apply: [["Recruiting", "Resume screening."], ["Customer support", "Deflection claims."], ["E-commerce", "Uplift claims."]],
  cards: [["If it is an estimate?", "Say so and show the working."], ["What makes a number comparable?", "The same data and definition for both."]],
});
