import { c } from '../schema';
export default c({
  title: "Explaining a project",
  depth: "working",
  understand: {
    what: "Telling what you built in two minutes: problem, your role, approach, hardest part, result.",
    why: "It opens most interviews and sets the follow-ups.",
    how: "Lead with the problem and result, give one design decision, stop and let them ask.",
    when: "Every interview.",
    misleads: "Listing tools is not explaining. \"We\" hides what you did.",
  },
  practice: [
    { kind: "story", prompt: "Write your two-minute account of your strongest project.", tips: ["The first sentence names the problem", "Every \"we\" that means \"I\" is changed", "One decision has a reason", "The result says how it was measured"] },
  ],
  interview: [{ q: "Tell me about a project.", weak: "I used Python, FastAPI, LangChain and Docker.",
    strong: "The problem and who had it, what I personally built, one decision and why, what broke, and the measured result with how I measured it.",
    points: ["problem first", "own role", "evidence"] }],
  apply: [["Hiring rounds", "Opening answer."], ["Customer support", "Explaining your work to a non-technical panel."], ["Developer tools", "Deep dive with an engineer."]],
  cards: [["Order to tell it?", "Problem, role, approach, difficulty, result."], ["How long first?", "About two minutes."]],
});
