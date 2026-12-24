import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Ownership and initiative",
  depth: "working",
  understand: {
    what: "Something you took responsibility for without being told, and saw through to a result.",
    why: "It predicts how much supervision you will need.",
    how: "Show the problem you noticed, why it mattered, what you did beyond your task, who you involved and the measured effect.",
    when: "Also asked as your proudest work or going beyond your role.",
    misleads: "Working late is effort, not ownership. Doing something without telling anyone can be a risk, not a strength.",
  },
  practice: [{ kind: "story", prompt: "Write about one problem you noticed and fixed.", tips: ["Who it affected", "What you did yourself", "How you checked it worked", "Who maintains it now"] }],
  interview: [{ q: "Give an example of taking ownership.", weak: "I always complete my tasks on time.",
    strong: "I noticed [problem] which was costing [impact]. It was not assigned to anyone, so I [checked with whom], built [solution] and measured [result]. I then documented it so others could run it.",
    points: ["noticed without being asked", "agreed the scope", "measured result", "handover"] }],
  cards: [["Difference between effort and ownership?", "Ownership carries a problem to a result."], ["What proves the result?", "A measure before and after."]],
  more: "Your story bank in this app.",
});
