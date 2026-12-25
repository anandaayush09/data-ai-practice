import { d, r } from '../../schema';
export default d({
  teach: "This question tests honesty, ownership and learning. The interviewer assumes everyone has failed. A candidate who cannot name one is either not reflecting or not being open.\n\n### Choose a real, contained failure\nPick something that was yours, mattered somewhat and led to a change you can point to. Avoid a disguised strength such as \"I work too hard\", and avoid anything involving dishonesty or serious harm.\n\n### Tell it with STAR\n- **Situation:** just enough context.\n- **Task:** what you were responsible for.\n- **Action:** what you did, including the mistake, then what you did about it.\n- **Result:** the effect, and what you learned.\n\nSpend most of the time on your actions after you noticed. That is what they are hiring.\n\n### Name the mistake plainly\n\"I did not check the row count after the join\" is better than \"there was a miscommunication\". Say it once, without long apology.\n\n### Say who you told\nRaising a problem early is one of the most valued behaviours. If you told someone quickly, include it. If you did not, say what you do now.\n\n### Show the change working\nA lesson is convincing when you can say where you applied it later. \"I now compare totals before sharing, and it caught a duplicate feed the next month.\"\n\n### Protect others\nDo not reveal confidential details or blame named people. Change specifics where needed, but never invent the event: follow-up questions go deep.\n\n### Have two ready\nOne technical and one about teamwork or planning. Interviewers sometimes ask for a second.\n\n### Practise the ending\nFinish on the change, not on the damage. The last sentence is what stays with the listener, so make it the safeguard and what it has caught.",
  example: { kind: "text",
      code: "An invented example. Question: \"Tell me about a time you failed.\"",
      output: "In a college project I was responsible for the results section, and we were showing them on Friday. I reported 94 percent accuracy without noticing that records of the same customer appeared in both the training and test sets. A teammate asked how it could be so high, and I found the overlap. I told the group that evening that the number was wrong, split the data by customer and reran it: 81 percent. We presented that and explained why. I now decide how to split before modelling, and on my next project that rule made me catch repeated sensor readings early.",
      steps: ["Situation and task in one sentence.", "The mistake is named exactly, in the first person.", "Action: told the group, fixed it, presented the honest figure.", "Result and learning, with a later case where it helped."] },
  practice: [
    { kind: "choice", prompt: "Which is the best failure to talk about?",
      options: ["A wrong figure you shared, corrected and then built a check for", "Working too hard on a project", "A time the whole team let you down although you did your part", "A mistake you hid successfully"],
      answer: [0], why: "It is real, yours and leads to a change." },
    { kind: "case", prompt: "Prepare one of your own.", steps: [{"ask": "Situation and your responsibility, in two sentences?", "model": "Enough to understand the stakes, no history."}, {"ask": "The mistake, in one plain sentence?", "model": "\"I did / did not ...\" with no passive voice."}, {"ask": "What did you do once you noticed, and who did you tell?", "model": "Two or three concrete actions."}, {"ask": "What changed, and where has it helped since?", "model": "A check or habit, and one later example."}] },
    { kind: "choice", prompt: "Find the flaw.", code: r`The project was late because my teammates did not send their
parts on time. I finished mine. In future I would choose a
better team.`,
      options: ["It moves the mistake onto others and shows no change", "It mentions a deadline", "It is told in the past tense", "It names a team project instead of a solo piece of work"],
      answer: [0], why: "No ownership and no learning, the two things being tested." },
  ],
  held: { kind: "choice", prompt: "In STAR, where should most of your time go?",
      options: ["Action", "Situation", "Task", "A conclusion about the company"],
      answer: [0], why: "Your actions are the evidence of how you work." },
  interview: [
    { q: "Tell me about a time you failed.",
      weak: "I cannot think of one, I plan carefully.",
      strong: "One real mistake of mine, its effect, what I did and whom I told, and the change that has since worked.",
      points: ["yours", "what you did", "lasting change"],
      followups: [["What was the impact?", "State it honestly: time lost, a wrong figure shared, a missed date."], ["How did the others react?", "Briefly and without blame, and what you did to repair trust."], ["Would you do anything else differently?", "One further thing, concrete, showing you thought about it since."]] },
    { q: "What is a weakness you are working on?",
      weak: "I am a perfectionist.",
      strong: "A real one that is not central to the role, how it showed up, and what I am doing about it with some sign of progress.",
      points: ["genuine", "action", "progress"] },
  ],
  checked: {"source": "UK National Careers Service: the STAR method", "url": "https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method", "date": "24 December 2026"},
});
