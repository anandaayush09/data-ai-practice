import { c } from '../schema';
export default c({
  title: "Why this and not that",
  depth: "working",
  understand: {
    what: "Defending each choice against a real alternative.",
    why: "Interviewers test whether you chose or copied.",
    how: "For each choice: the need, the options, why this one, what it costs, when you would switch.",
    when: "Before any interview about a project.",
    misleads: "\"It is industry standard\" is not a reason.",
  },
  practice: [
    { kind: "story", prompt: "Pick one tool choice in your project and defend it against one alternative.", tips: ["Names the requirement", "Names a real alternative", "Admits a cost", "Says when you would switch"] },
  ],
  interview: [{ q: "Why did you use this database?", weak: "It is popular.",
    strong: "The need it met, the alternative I considered, the trade-off I accepted and the point at which I would change.",
    points: ["alternative", "trade-off", "switch condition"] }],
  apply: [["Banking", "Why a simple model."], ["E-commerce", "Why batch scoring."], ["Legal", "Why retrieval over fine-tuning."]],
  cards: [["Five parts of a defence?", "Need, options, reason, cost, switch point."], ["If you did not compare?", "Say so, and say how you would now."]],
});
