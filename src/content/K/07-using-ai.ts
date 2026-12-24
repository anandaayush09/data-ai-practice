import { c } from '../schema';
export default c({
  title: "Using AI honestly",
  depth: "conceptual",
  understand: {
    what: "Saying how you used AI tools, and showing you understand the result.",
    why: "Employers expect AI use and test whether you own the work.",
    how: "State what it did, what you checked and changed, and where it was wrong. Follow the rules of the assessment.",
    when: "When asked, and whenever rules require disclosure.",
    misleads: "Claiming no help and then failing to explain the code is worse than admitting it.",
  },
  practice: [
    { kind: "story", prompt: "Describe how AI helped with one project and how you verified it.", tips: ["Says which parts", "Names a mistake it made", "Shows your check"] },
  ],
  interview: [{ q: "Did you use AI to build this?", weak: "No, never.",
    strong: "Yes, for these parts; I verified by tests and reading, corrected these mistakes, and I can explain or change any of it.",
    points: ["honest scope", "verification", "ownership"] }],
  apply: [["Recruiting", "Take-home rules."], ["Banking", "Review of generated code."], ["Developer tools", "Daily workflow question."]],
  cards: [["What must you be able to do?", "Explain and modify the code."], ["If AI use is banned?", "Do not use it."]],
});
