import { c } from '../schema';
export default c({
  title: "Business memos",
  depth: "working",
  understand: {
    what: "A short written result: the conclusion, the evidence, the decision needed, and the limits.",
    why: "It is read by people who were not in the meeting, and later.",
    how: "Title with the finding. First lines: what you recommend and why. Then three facts with numbers and comparisons, risks, next step and date. One page.",
    when: "Decisions, incidents, test results.",
    alternatives: "A dashboard for monitoring; a talk for discussion.",
    misleads: "Telling the story in the order you worked buries the answer. Percentages without the base mislead.",
  },
  practice: [
    { kind: "story", prompt: "Write a memo of under 120 words: weekly orders fell 8%, only on Android, since Tuesday's release, and crashes at checkout tripled.", tips: ["Put the conclusion and the action in the first sentence", "Give numbers with a comparison", "Say what is not yet known", "End with who does what by when"] },
    { kind: "choice", prompt: "Which title is best?", options: ["Android checkout crashes since Tuesday cut weekly orders 8%", "Weekly order analysis", "Some observations on the weekly order data and a few possible causes of note"], answer: [0], why: "The title alone delivers the finding." },
  ],
  interview: [{ q: "How do you write up an analysis?", weak: "I document every step in order.",
    strong: "Conclusion and recommendation first, then the evidence a reader needs to trust it, the limits, and the next action with an owner. Method and queries go below or in a link.",
    points: ["conclusion first", "evidence and limits", "action and owner"] }],
  apply: [["Banking", "A fraud spike note."], ["Education", "A term review."], ["Logistics", "A delay incident summary."]],
  cards: [["What goes in the first sentence?", "The finding and what to do."], ["What should a percentage come with?", "Its base."]],
  more: "Your Data Analyst guide: business communication.",
});
