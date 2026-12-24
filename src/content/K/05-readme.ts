import { c } from '../schema';
export default c({
  title: "README writing",
  depth: "conceptual",
  understand: {
    what: "The page that says what the project does, how to run it, how it works and how you checked it.",
    why: "It is often all a reviewer reads.",
    how: "Problem, demo, run steps, design, decisions, results, limits.",
    when: "Every project you show.",
    misleads: "Run steps that fail on a clean machine undo the rest.",
  },
  practice: [
    { kind: "story", prompt: "Draft the first five lines of a README for one project.", tips: ["Says who it is for", "Says what it does in one sentence", "Gives a command to run it", "Mentions how it was checked"] },
  ],
  interview: [{ q: "What should a portfolio README contain?", weak: "A list of libraries.",
    strong: "What and why, how to run, architecture, key decisions, measured results and known limits.",
    points: ["run steps", "decisions and results"] }],
  apply: [["Developer tools", "Open-source style."], ["Education", "Coursework turned portfolio."], ["Banking", "Reviewable documentation."]],
  cards: [["How to check run steps?", "Follow them from a fresh clone."], ["What shows maturity?", "Stating limits."]],
});
