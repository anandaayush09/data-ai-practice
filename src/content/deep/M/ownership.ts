import { d, r } from '../../schema';
export default d({
  teach: "Ownership means carrying a problem to a result: noticing it, agreeing to take it on, finishing it and making sure it keeps working. Effort alone is not ownership.\n\n### What a strong story contains\n- A problem you noticed yourself, or one that was falling between people.\n- Why it mattered, in time, money, errors or frustration.\n- A check with whoever it affected, so you solved the right thing.\n- What you did, including the dull parts: testing, documenting, chasing.\n- The measured result.\n- What happened after you left it.\n\n### Initiative with permission\nTaking initiative is not doing whatever you like. Say that you told your lead what you planned and roughly how long it would take. It shows judgement about other priorities.\n\n### Small stories count\nA script that saved two hours a week, a definition you got three teams to agree, a data check nobody had written. Scale matters less than completeness.\n\n### The handover test\nAsk: if you were away for a month, would it still work? A README, a named owner and an alert are what turn a fix into something owned.\n\n### Be exact about your part\nIf others helped, say who did what. Interviewers probe \"we\" until they find your share, so give it first.\n\n### When it did not work\nA problem you took on and could not solve can still show ownership: what you tried, why you stopped and what you handed over.\n\n### Find your story\nAsk what you did last term or last job that nobody had asked for, and that someone still uses.",
  example: { kind: "text",
      code: "An invented example. Question: \"Give an example of taking ownership.\"",
      output: "In my internship, two teams quoted different figures for active customers, and meetings kept stalling on it. It was nobody’s task. I asked my manager if I could spend two days on it, then spoke to both teams and found one counted logins and the other paid orders. I wrote both definitions down, got them to agree which one the weekly report would use, built that as a single query and added a one-line definition on the dashboard. The disagreement stopped coming up, and the query was still in use when I left, with a named person in charge.",
      steps: ["A problem falling between people, with its cost.", "Permission and a time limit before starting.", "The work includes people, not only code.", "A lasting result and a handover."] },
  practice: [
    { kind: "choice", prompt: "Which best shows ownership?",
      options: ["I noticed a feed failing silently, agreed to fix it, added an alert and documented it", "I always finish tasks assigned to me", "I stayed late every day for a month to make sure everything I was given got finished", "I told someone there was a problem"],
      answer: [0], why: "It goes from noticing to a durable fix." },
    { kind: "case", prompt: "Prepare your own.", steps: [{"ask": "What did you notice, and who did it affect?", "model": "A concrete problem and person."}, {"ask": "Who did you check with before starting?", "model": "Shows you did not ignore other priorities."}, {"ask": "What did you do, start to finish?", "model": "Include testing and documenting."}, {"ask": "How do you know it worked, and who owns it now?", "model": "A measure or observation, and a handover."}] },
    { kind: "choice", prompt: "Find the flaw.", code: r`Nobody asked, but I built a big dashboard over two weeks with
twenty charts. It was a great learning experience.`,
      options: ["It ends at building, with no sign anyone used it or that it works", "It names a tool", "The work was not assigned, so it should not be presented as theirs", "It took two weeks"],
      answer: [0], why: "Without use or a result, it is activity and not ownership." },
  ],
  held: { kind: "choice", prompt: "Before spending a week on a problem you noticed, what should you do?",
      options: ["Tell your lead the problem, the plan and the likely time", "Build a small version first, so your lead can judge something real", "Wait for planning, and add it to the list of things to discuss", "Start in your own time, and report once you know it works"],
      answer: [0], why: "Initiative includes respecting priorities." },
  interview: [
    { q: "Tell me about something you did without being asked.",
      weak: "I helped my team whenever they needed.",
      strong: "The problem and who it hurt, the check I made before starting, what I built, how I measured it and how it was handed over.",
      points: ["noticed", "finished", "measured", "handed over"],
      followups: [["How did you know it was worth doing?", "The cost of the problem, even roughly, against the time to fix it."], ["Did anyone object?", "Say who and why, and how you answered or changed the plan."], ["What would you improve now?", "One honest gap, such as no tests or a single point of failure."]] },
    { q: "What do you do when a task is blocked by someone else?",
      weak: "I wait for them.",
      strong: "I say what I need and by when, offer a smaller request or a workaround, keep other parts moving, and raise it early if the date is at risk.",
      points: ["clear request", "early escalation"] },
  ],
  checked: {"source": "MIT Career Advising: the STAR method for behavioural interviews", "url": "https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/", "date": "24 December 2026"},
});
