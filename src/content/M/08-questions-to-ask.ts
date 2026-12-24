import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Questions to ask them",
  depth: "working",
  understand: {
    what: "Your questions at the end of the interview.",
    why: "They show interest and help you decide whether to join.",
    how: "Ask about the work, how success is judged, the team and the biggest current problem. Prepare five; ask two or three.",
    when: "Always have some ready, and fit them to who you are speaking with.",
    misleads: "Asking only about leave or what the website already says can end a good interview flat.",
  },
  practice: [{ kind: "story", prompt: "Write five questions for a company you are targeting.", tips: ["Not answered on their website", "One about the first three months", "One about how the team checks quality", "One for the manager, one for a peer"] }],
  interview: [{ q: "Do you have any questions for us?", weak: "No, you have explained everything.",
    strong: "Yes. What would a good first three months look like in this role? What is the hardest problem the team is working on now? How do you decide that a model or report is good enough to ship?",
    points: ["about the work", "about success", "shows you listened"] }],
  cards: [["How many to prepare?", "About five, ask two or three."], ["A strong question for any data role?", "How is success measured in the first months?"]],
  more: "Notes from the interview itself.",
});
