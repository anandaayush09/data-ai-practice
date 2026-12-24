import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Learning something quickly",
  depth: "working",
  understand: {
    what: "A case where you had to use something new under time pressure.",
    why: "Tools in data and AI change constantly.",
    how: "Explain what you needed, how you learned it (official docs, a small prototype, asking the right person), what you delivered and how you checked it was correct.",
    when: "Especially when the job lists tools you have not used.",
    misleads: "Saying you learn fast without a story is a claim, not evidence.",
  },
  practice: [{ kind: "story", prompt: "Write one example, with the days it took and how you checked your understanding.", tips: ["The deadline", "Your method", "What you shipped", "What you still did not know"] }],
  interview: [{ q: "You have not used this tool. How will you manage?", weak: "I am a quick learner.",
    strong: "I have not used [tool] directly. I have used [similar thing], and the concepts of [shared idea] carry over. When I needed [other tool] I built a small version in [time] and then [delivered result]. I would do the same here.",
    points: ["honest about the gap", "transferable idea", "evidence", "plan"] }],
  cards: [["How to answer a skills gap?", "Be honest, link a related skill, show evidence, give a plan."], ["Should you claim experience you lack?", "No."]],
  more: "Your story bank in this app.",
});
