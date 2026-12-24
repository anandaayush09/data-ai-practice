import { c } from '../schema';
export default c({
  title: "What broke",
  depth: "working",
  understand: {
    what: "An account of a real failure in your project and how you found and fixed it.",
    why: "It proves you built and ran it.",
    how: "Symptom, how you investigated, root cause, fix, what now prevents it.",
    when: "Asked in most deep dives.",
    misleads: "A failure with no cause or prevention sounds invented or careless.",
  },
  practice: [
    { kind: "story", prompt: "Describe one real bug or failure from your own work.", tips: ["A concrete symptom", "How you narrowed it down", "The actual cause", "A test or check added"] },
  ],
  interview: [{ q: "What went wrong in your project?", weak: "Nothing major.",
    strong: "A specific symptom, the evidence that led to the cause, the fix, and the test or check I added.",
    points: ["specific", "evidence", "prevention"] }],
  apply: [["Developer tools", "Debugging round."], ["Voice agents", "An outage story."], ["Healthcare", "A data fault caught."]],
  cards: [["What should end the story?", "What prevents a repeat."], ["Should you blame others?", "No."]],
});
