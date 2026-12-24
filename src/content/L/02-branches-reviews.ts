import { c } from '../schema';
export default c({
  title: "Branches and reviews",
  depth: "working",
  understand: {
    what: "Work on a short-lived branch, open a pull request, get it reviewed and merged.",
    why: "Changes are checked before they reach everyone.",
    how: "Small branches, clear description of why, tests passing, respond to comments, resolve conflicts by understanding both sides.",
    when: "Any shared project.",
    misleads: "Huge pull requests get skimmed and approved without being read.",
  },
  practice: [
    { kind: "choice", prompt: "Which pull request is easiest to review well?", options: ["40 lines fixing one bug with a test", "2,000 lines mixing a refactor and a feature", "An empty description with 15 files"], answer: [0], why: "One purpose with evidence." },
  ],
  interview: [{ q: "What makes a good pull request?", weak: "Lots of changes at once.",
    strong: "One purpose, small enough to read, a description of why and how it was tested.",
    points: ["small", "why", "tested"] }],
  apply: [["Banking", "Two-person approval."], ["E-commerce", "Release safety."], ["Developer tools", "Open source contributions."]],
  cards: [["Merge conflict means?", "Both sides changed the same lines."], ["Why short-lived branches?", "Fewer conflicts."]],
});
