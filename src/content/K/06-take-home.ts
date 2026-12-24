import { c } from '../schema';
export default c({
  title: "Take-home defence",
  depth: "working",
  understand: {
    what: "Explaining and changing your take-home submission in a follow-up call.",
    why: "It is where copied work is exposed.",
    how: "Reread it, list assumptions and shortcuts, prepare what you would do with more time, and practise a live change.",
    when: "Before every take-home review.",
    misleads: "Code you cannot explain counts against you even when it works.",
  },
  practice: [
    { kind: "story", prompt: "List the three weakest points of a project and your fix for each.", tips: ["Each is specific", "Each has a fix", "The order shows priority"] },
  ],
  interview: [{ q: "What would you do with more time?", weak: "Nothing, it is complete.",
    strong: "Name the weakest part, the specific improvement, how I would test it, and what I deliberately left out.",
    points: ["honest weakness", "priority", "test"] }],
  apply: [["Recruiting", "Review round."], ["Developer tools", "Pair programming on your code."], ["Healthcare", "Explaining safety choices."]],
  cards: [["Before the call?", "Rerun it and reread every file."], ["A shortcut taken: say it?", "Yes, with why."]],
});
