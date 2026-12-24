import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "A failure or mistake",
  depth: "working",
  understand: {
    what: "A real mistake of yours, what it cost, what you did and what you changed.",
    why: "They are testing honesty, ownership and whether you learn.",
    how: "Situation, task, action, result, then the change you made that still holds. Spend most of the time on your actions.",
    when: "Also asked as weakness, a missed deadline or a bug you shipped.",
    misleads: "A disguised strength, such as I work too hard, signals that you are hiding the answer.",
  },
  practice: [{ kind: "story", prompt: "Write one real failure as situation, task, action, result, and what you changed.", tips: ["Your mistake, not the team's", "Say what it cost", "A concrete change such as a test or a checklist", "Nothing confidential"] }],
  interview: [{ q: "Tell me about a time you failed.", weak: "I cannot think of a big failure, I am very careful.",
    strong: "In [situation] I [the mistake]. It caused [impact]. I told [who] as soon as I saw it, fixed [how], and then added [safeguard] so it could not recur. Since then [evidence it worked]. Use only what really happened.",
    points: ["real and yours", "told people early", "fixed it", "lasting change"] }],
  cards: [["What must the answer end with?", "What you changed and whether it worked."], ["Who is the subject?", "You: I did, not we did."]],
  more: "Your story bank in this app.",
});
