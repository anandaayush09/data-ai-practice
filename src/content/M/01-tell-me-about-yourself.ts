import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Tell me about yourself",
  depth: "working",
  understand: {
    what: "A 60 to 90 second summary linking what you have done to this role. It usually opens the interview.",
    why: "It sets what they ask next, and a clear start calms you.",
    how: "Present, past, future: what you do now, one or two proofs from earlier that matter for this job, and why this role is the next step.",
    when: "Prepare one version per role type and adjust the proofs to the job description.",
    misleads: "A memorised life story sounds safe to you and tells them nothing about fit.",
  },
  practice: [{ kind: "story", prompt: "Write your introduction for one target role. Say it aloud and time it.", tips: ["Under 90 seconds", "One result with a number you can defend", "End on why this role", "Nothing that your resume cannot back up"] }],
  interview: [{ q: "Tell me about yourself.", weak: "I was born in my home town, did my schooling there, then my degree, and I am a hard-working quick learner.",
    strong: "I currently work on [what you do], mainly [two skills]. The piece I am proudest of is [project], where [your action] led to [result]. I enjoyed [part] most, which is why this [role] appeals: it centres on [requirement from the job]. Fill the brackets with your own facts.",
    points: ["present, past, future", "one concrete proof", "tied to this job", "under 90 seconds"] }],
  cards: [["What is the shape of a good introduction?", "Present, one or two proofs, why this role."], ["How long?", "About 60 to 90 seconds."]],
  more: "Your story bank in this app.",
});
