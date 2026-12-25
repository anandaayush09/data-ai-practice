import { c } from '../schema';
export default c({
  title: "Root-cause analysis",
  depth: "working",
  understand: {
    what: "Following a problem back to a cause you can act on, and testing it rather than assuming it.",
    why: "Fixing the symptom means it returns.",
    how: "State the problem with a number. List possible causes as a tree, decide what evidence would rule each out, check the likely and cheap ones first, and keep asking why until you reach something changeable.",
    when: "Recurring or costly problems.",
    alternatives: "A controlled test when you can change the suspected cause safely.",
    misleads: "Two things changing together is not cause. Stopping at 'human error' ends the search too early.",
  },
  practice: [
    { kind: "choice", prompt: "Refunds rose in the week a new courier started. Which evidence best supports the courier being the cause?", options: ["The rise appears only in regions that switched, not in those that did not", "Refunds went up in the very same week that the new courier started delivering", "A manager believes the courier is poor", "Total orders also rose"], answer: [0], why: "A comparison with unaffected regions separates the courier from anything else that happened that week." },
    { kind: "case", prompt: "Support tickets about payments doubled.", steps: [
      { ask: "What are the first three branches of your tree?", model: "More payments (volume), more failures per payment (gateway, bank, app release), or more reporting per failure (a new contact button)." },
      { ask: "What one query separates the first from the rest?", model: "Tickets per thousand payments over time." },
    ] },
  ],
  interview: [{ q: "How do you know you found the real cause?", weak: "The timing matches.",
    strong: "It predicts what else should be true and that checks out: it appears where exposed and not where unexposed, the size fits, and reversing it removes the effect if I can try. I say how confident I am.",
    points: ["exposed against unexposed", "size fits", "reversal or test"] }],
  apply: [["Manufacturing", "Why one line has more defects."], ["Healthcare", "Why waiting times rose."], ["Logistics", "Why one hub is late."]],
  cards: [["What makes a hypothesis useful?", "Some evidence could rule it out."], ["Rate or count first?", "Rate, to remove the effect of volume."]],
  more: "Your Data Analyst guide: business cases.",
});
