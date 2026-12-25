import { c } from '../schema';
export default c({
  title: "Communicating uncertainty",
  depth: "working",
  understand: {
    what: "Saying how sure you are, and why, in words the listener can act on.",
    why: "A bare number reads as exact; a pile of caveats reads as nothing.",
    how: "Give a range, name the biggest source of doubt, say what you would do anyway, and what would settle it. Use counts for small samples.",
    when: "Forecasts, samples, estimates and early results.",
    alternatives: "Scenarios (low, expected, high) when a range is hard to compute.",
    misleads: "Extra decimal places suggest precision. 'No significant difference' is often heard as 'proven equal'. A confidence interval covers sampling noise, not a biased sample.",
  },
  practice: [
    { kind: "choice", prompt: "A test gives +2% with a 95% interval from -1% to +5%. What do you say?", options: ["The likely effect is small and may be zero; the data cannot rule out a small loss or a solid gain", "The new version raises conversion by 2%, so it should be rolled out to every user this week as a clear win", "It has no effect"], answer: [0], why: "The interval includes zero and also useful gains." },
    { kind: "case", prompt: "A director asks for next quarter's revenue 'as one number'.", steps: [
      { ask: "What do you give them?", model: "The single expected figure they asked for, with the range around it and the one assumption that moves it most." },
      { ask: "They push: 'just the number'.", model: "Give it, and add one sentence: what has to hold for it to happen and when you will update it." },
    ] },
  ],
  interview: [{ q: "How do you explain a confidence interval to a non-technical person?", weak: "There is a 95% probability the true value is in it.",
    strong: "Our data is a sample, so the figure could be off; this range shows the values that are reasonably consistent with what we saw. A wide range means we need more data before betting on it.",
    points: ["sample noise", "range of consistent values", "width and decision"] }],
  apply: [["Travel", "Demand forecasts."], ["Healthcare", "Small pilot results."], ["E-commerce", "A/B test readouts."]],
  cards: [["What does a confidence interval not cover?", "Bias in how the data was collected."], ["Why give counts with small samples?", "'2 of 5' shows how thin it is; '40%' hides it."]],
  more: "Practical Statistics: confidence intervals.",
});
