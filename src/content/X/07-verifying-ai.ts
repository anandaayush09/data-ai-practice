import { c } from '../schema';
export default c({
  title: "Verifying AI output",
  depth: "working",
  understand: {
    what: "Treating generated code, numbers and summaries as claims to test.",
    why: "Fluent output is not evidence.",
    how: "Recompute key figures another way, open cited sources, test edge cases, and keep a small set of questions with known answers to re-run when the tool changes. Do not paste private data into tools that are not approved for it.",
    when: "Before anything generated informs a decision or reaches another person.",
    alternatives: "Not using the tool where checking costs more than doing.",
    misleads: "Asking the same model 'are you sure?' is not an independent check. A summary can cite a real document for a claim it does not contain.",
  },
  practice: [
    { kind: "choice", prompt: "An assistant says 'revenue rose 12% because of the new pricing'. Which checks are needed?", options: ["Recompute the 12% from the data", "Ask what else changed and whether unaffected groups also rose", "Ask the assistant how confident it is and accept a high rating", "Check the answer is well written"], answer: [0, 1], why: "One checks the number, the other the causal claim." },
    { kind: "case", prompt: "Your team wants to let a chatbot answer data questions.", steps: [
      { ask: "How do you test it before launch?", model: "A fixed set of real questions with verified answers, including tricky ones it should refuse; score correctness, not style." },
      { ask: "What stays after launch?", model: "Show the query and definitions used, log questions, sample answers for review, and re-run the test set on every change." },
    ] },
  ],
  interview: [{ q: "How do you verify an AI-generated analysis?", weak: "I read it and see if it sounds right.",
    strong: "I trace each important claim to data: recompute numbers independently, check sources say what is claimed, look for causal language without a design behind it, and test edge cases.",
    points: ["recompute", "check sources", "causal claims"] }],
  apply: [["Legal", "Checking a generated contract summary."], ["Recruiting", "Reviewing a generated shortlist rationale."], ["Cybersecurity", "Confirming a generated incident summary."]],
  cards: [["Is asking the model to double-check independent?", "No."], ["What is a regression set for an assistant?", "Questions with known answers re-run after changes."]],
  more: "Related: LLM evaluation lessons.",
});
