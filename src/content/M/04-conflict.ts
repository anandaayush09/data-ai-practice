import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Disagreement and conflict",
  depth: "working",
  understand: {
    what: "A time you and someone disagreed about work and how it was resolved.",
    why: "They want to know you can argue with evidence and stay on good terms.",
    how: "State the disagreement fairly, their reasons and yours, how you tested or compared, what was decided and how you worked together after.",
    when: "Also asked about difficult colleagues, pushback from a manager or a stakeholder.",
    misleads: "A story where the other person was foolish and you were right shows the problem they are screening for.",
  },
  practice: [{ kind: "story", prompt: "Write one disagreement, including the other side's best argument.", tips: ["Their view stated fairly", "Data or a small test", "A decision and your part in carrying it out", "No blame"] }],
  interview: [{ q: "Tell me about a conflict with a teammate.", weak: "I never have conflicts, I get along with everyone.",
    strong: "We disagreed on [decision]. Their concern was [reason], mine was [reason]. I suggested [comparison or test]. The result was [outcome], and we went with [choice]. I learned [something about their concern or about raising it earlier].",
    points: ["both views", "evidence", "resolution", "relationship kept"] }],
  cards: [["What shows maturity here?", "Stating the other view well."], ["What if you were overruled?", "Say how you committed and followed up."]],
  more: "Your story bank in this app.",
});
