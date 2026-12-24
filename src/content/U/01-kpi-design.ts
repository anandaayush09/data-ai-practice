import { c } from '../schema';
export default c({
  title: "KPI design",
  depth: "working",
  understand: {
    what: "Choosing a few measures that show whether a goal is being met, each with an exact definition, owner and guardrail.",
    why: "Teams do what is measured, including the wrong thing.",
    how: "Start from the goal. Pick one main measure, the drivers that move it, and a guardrail that would reveal gaming. Write numerator, denominator, time window, exclusions and source.",
    when: "New products, new teams, and whenever two reports disagree.",
    alternatives: "Qualitative review when a number would mislead.",
    misleads: "A count that only goes up (total signups) flatters. An average hides who is badly served. A target can be hit by lowering quality.",
  },
  practice: [
    { kind: "case", prompt: "A food delivery app wants to measure 'delivery quality'.", steps: [
      { ask: "Propose the main measure with its definition.", model: "Share of delivered orders that arrive by the promised time with no complaint or refund, per week, over orders placed; cancelled-by-customer excluded." },
      { ask: "Name two drivers and a guardrail.", model: "Drivers: kitchen preparation time and rider assignment time. Guardrail: the promised time itself, so the team cannot hit the target by promising later, plus rider safety incidents." },
      { ask: "How could it be gamed, and how do you notice?", model: "Marking orders delivered early, or padding estimates. Watch average promised time and compare the delivered timestamp with customer location or complaints." },
    ] },
  ],
  interview: [{ q: "How do you choose a KPI for a new feature?", weak: "Track how many people click it.",
    strong: "I ask what outcome the feature should change, pick one measure of that outcome with a clear denominator and window, add the adoption steps that lead to it and a guardrail, and agree the definition before launch.",
    points: ["outcome not activity", "definition", "guardrail"] }],
  apply: [["Education", "Course completion with a learning check."], ["Customer support", "Resolution without reopening."], ["Banking", "Loans disbursed with early default as guardrail."]],
  cards: [["What is a guardrail metric?", "One that shows if the main metric is being improved harmfully."], ["What five things define a metric?", "Numerator, denominator, window, exclusions, source."]],
  more: "Your Data Analyst guide: business communication.",
});
