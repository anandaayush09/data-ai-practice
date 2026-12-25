import { d, r } from '../../schema';
export default d({
  teach: "Anyone who has run real work has seen it fail. An account of a failure shows that you built the thing, can investigate and learn. It is one of the hardest answers to fake.\n\n### The shape\n1. **Symptom.** What was seen, by whom. \"Totals were 8 percent high on Monday.\"\n2. **Investigation.** What you checked and what each check ruled out.\n3. **Cause.** The actual mechanism, not \"a bug\".\n4. **Fix.** What changed.\n5. **Prevention.** The test, alert or process that would now catch it.\n\n### Choose the story well\nPick a failure with a real cause you understood, where you did something deliberate. A typo you fixed in a minute teaches nothing. A silent wrong answer is often the best choice, because it shows care: errors that crash are easy to notice.\n\n### Narrowing down\nDescribe how you cut the problem in half. Did it happen for all rows or one group? Did it start on a date? Could you reproduce it with ten rows? This is the part interviewers listen to.\n\n### Blame the system, not a person\nGood engineering reviews ask what allowed the mistake, not who made it. \"The load job had no uniqueness check\" is useful. \"A teammate ran it twice\" is not, and it sounds defensive.\n\n### Own your part\nIf it was your change, say so plainly, once, then move to what you did. Long apology is as unhelpful as denial.\n\n### Keep a failure log\nWhen something breaks, write five lines the same day. Details such as the error message and how long it took are gone within a week, and they are what make an account convincing.\n\n### Nothing went wrong?\nThen talk about something that nearly did, such as a check that caught bad input before release, and say why you had added it.",
  example: { kind: "text",
      code: "An invented example. Question: \"What broke in your project?\"",
      output: "A weekly sales report showed revenue about 8 percent high. I compared it with the payments table by day and found only Mondays differed. Row counts showed that orders loaded on Monday appeared twice: the weekend job and the Monday job overlapped, and nothing stopped a second copy. I removed duplicates by order id keeping the latest load, then made the load an upsert with a unique key, and added a test that fails the run if any id repeats. I also told the two people who had used the figure, with the corrected numbers.",
      steps: ["The symptom has a size and a place.", "Each check narrows the search: by day, then by row count.", "The cause is a mechanism: two jobs overlapped and nothing prevented a second copy.", "The fix, the prevention and informing users are all there."] },
  practice: [
    { kind: "choice", prompt: "Which is a root cause?",
      options: ["The load job could insert the same order twice and no constraint rejected it", "There was a bug", "The numbers were wrong", "Someone on the team was careless and did not check their work before loading"],
      answer: [0], why: "It names a mechanism that can be fixed and tested." },
    { kind: "case", prompt: "Rebuild one failure from your own work.", steps: [{"ask": "What was the first sign, and who saw it?", "model": "A concrete observation with a number or message."}, {"ask": "What did you check, in what order?", "model": "Two or three checks and what each ruled out."}, {"ask": "What was the cause?", "model": "One mechanism you could explain on a whiteboard."}, {"ask": "What now prevents it?", "model": "A test, constraint, alert or review step, and whether it has ever fired."}] },
    { kind: "choice", prompt: "Find the flaw in this account.", code: r`The pipeline started failing before a deadline. I restarted it
a few times and it worked. After that there was no problem.`,
      options: ["There is no cause, so the fix cannot be shown to address anything", "It mentions a deadline", "It says \"I\"", "It is about a data problem, which interviewers tend to find dull"],
      answer: [0], why: "Restarting hid the symptom. Without a cause it will return." },
  ],
  held: { kind: "choice", prompt: "A review finds that a failure happened because a colleague ran a script against the wrong database. Which action item is best?",
      options: ["Make the script require the target name and refuse production without a confirm step", "Remind the team to check the database name before running any script, and add it to onboarding", "Remove that colleague’s access to scripts until they have shown they can run them safely every time", "Record who ran the script and when, and ask that person to present what happened at the next review"],
      answer: [0], why: "It changes the system so the same mistake is hard for anyone to repeat." },
  interview: [
    { q: "What was the hardest bug you fixed?",
      weak: "I had many errors but I solved them all using documentation.",
      strong: "One case: the symptom, how I narrowed it down, the cause, the fix and the check I added, in under two minutes.",
      points: ["specific", "method of narrowing", "prevention"],
      followups: [["How did you know that was the cause?", "I could reproduce it with the cause present and it disappeared when removed."], ["How long was it broken before anyone noticed?", "Give the real time, and say what would have caught it sooner."], ["What did you change about how you work?", "One habit or check you now apply to new work."]] },
    { q: "Your model did well in testing and badly in use. Why might that happen?",
      weak: "The model needs more data.",
      strong: "Leakage in testing, data in use differing from training, a different pipeline for features, or labels defined differently. I would compare inputs from use with the test inputs first.",
      points: ["several causes", "what to check first"] },
  ],
  checked: {"source": "Google, Site Reliability Engineering: postmortem culture", "url": "https://sre.google/sre-book/postmortem-culture/", "date": "24 December 2026"},
});
