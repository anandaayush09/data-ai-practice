import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Why this role and company",
  depth: "working",
  understand: {
    what: "Your reason for choosing them, backed by something specific about the company and the work.",
    why: "It separates you from people applying everywhere.",
    how: "Name one real thing about their product or problem, one thing in the role you want to do, and one thing you bring to it.",
    when: "Every interview; research for twenty minutes first.",
    misleads: "Praise that fits any company, such as great culture, reads as no research.",
  },
  practice: [{ kind: "story", prompt: "Pick a company. Write three sentences: something specific about them, the work you want, what you bring.", tips: ["A fact you checked, with its source", "Something from the job description", "A proof from your own work", "No flattery"] }],
  interview: [{ q: "Why do you want to join us?", weak: "You are a big company and there is good growth.",
    strong: "Your [product or problem] interests me because [reason from your experience]. The role involves [task], which I have done in [project] and want to do at larger scale. I can contribute [specific strength] from the start.",
    points: ["specific to them", "specific to the role", "what you bring"] }],
  cards: [["Three parts of the answer?", "Them, the work, your contribution."], ["What makes it sound generic?", "It would fit any company."]],
  more: "The company's product pages, engineering blog and recent news.",
});
