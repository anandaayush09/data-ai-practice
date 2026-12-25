import { d, r } from '../../schema';
export default d({
  teach: "\"Why did you use that?\" tests whether you chose or copied. The strongest answers show a need, at least one real alternative and a cost you accepted.\n\n### The five parts\n1. **Need.** The requirement that mattered: speed, cost, accuracy, privacy, team skill, time.\n2. **Options.** What else could have met it, including doing nothing or using a rule.\n3. **Reason.** Why this one fitted the need best.\n4. **Cost.** What got worse because of the choice.\n5. **Switch point.** What change would make you choose differently.\n\n### Start from the requirement\n\"I used PostgreSQL because it is reliable\" invites \"so are others\". \"We needed transactions across orders and stock, and the data fitted tables\" ends the argument, because the reason is about your problem.\n\n### Compare like with like\nName the closest alternative, not a silly one. Say where it would have been better. Interviewers trust a candidate who can argue for the other side.\n\n### If you did not compare\nSay so: \"I used it because I knew it and had two weeks. Looking back I would compare it with this, on these two measures.\" Inventing a comparison is risky, because the next question is about its results.\n\n### A simple baseline\nAsk of every model choice whether a simpler method would have done. A keyword rule, a logistic regression or a single prompt is an alternative that must be beaten, not ignored.\n\n### Keep a decision note\nFor each project write three or four choices as one line each: need, choice, alternative, cost. Ten minutes of writing saves you from improvising under pressure.\n\n### Common mistakes\n\"It is the industry standard.\" \"It is the latest.\" \"The tutorial used it.\" Each says nothing about your need, and each invites a harder question.",
  example: { kind: "text",
      code: "An invented example. Question: \"Why did you use retrieval and not fine-tune a model?\"",
      output: "The answers had to come from college policy that changes every term, and staff needed to see which page an answer came from. Retrieval lets us update a document and have the new answer the same day, with a link. Fine-tuning would have meant retraining after each change and no source to show. The cost is that answers depend on finding the right passage, so we had to build tests for retrieval. If we needed a fixed style or a narrow task with stable rules, I would look at fine-tuning.",
      steps: ["It opens with the two requirements, not with the technology.", "The alternative is named and judged against the same requirements.", "A cost is admitted and what was done about it.", "It ends with the condition that would change the answer."] },
  practice: [
    { kind: "choice", prompt: "Which answer to \"Why this database?\" is strongest?",
      options: ["We needed orders and stock to change together or not at all, so transactions mattered most", "It is very popular, has excellent documentation and a large community that can answer questions", "My senior suggested it", "It can handle any scale"],
      answer: [0], why: "It names the requirement that decided the choice." },
    { kind: "case", prompt: "Defend one choice in a project of yours.", steps: [{"ask": "What requirement drove it?", "model": "One or two concrete needs with numbers where you have them: volume, latency, budget, deadline."}, {"ask": "What was the closest alternative?", "model": "A serious option, and what it does better."}, {"ask": "What did your choice cost?", "model": "Something real: money, speed, complexity, or a limit you had to work around."}, {"ask": "When would you switch?", "model": "A specific change, such as ten times the data or a new privacy rule."}] },
    { kind: "choice", prompt: "Find the flaw in this defence.", code: r`I chose a vector database because it is what modern AI apps use.
It is fast and scalable. It was a bit expensive, but worth it.`,
      options: ["It gives no requirement, so nothing shows why this choice fits", "It does not mention the version number", "It admits that the choice has a cost, which weakens the defence", "It is under a minute"],
      answer: [0], why: "Every reason given would apply to any project." },
  ],
  held: { kind: "choice", prompt: "You never compared your tool with an alternative. What is the best answer?",
      options: ["Say so, then say what you would compare it with and on which measures", "Describe how the comparison would most likely have turned out, based on what you know about each option", "Explain that your tool was built for this exact problem, so a comparison would not have told you much", "Point to the strong results you did measure, which show that the alternative was not needed"],
      answer: [0], why: "Honesty plus a method holds up under follow-ups. An invented comparison does not." },
  interview: [
    { q: "Why did you choose this model?",
      weak: "It had the best accuracy.",
      strong: "It met the accuracy we needed on our own test set at a cost and speed we could afford. A simpler baseline was short of the target, and a larger model was slower for little gain.",
      points: ["requirement", "baseline and alternative", "trade-off"],
      followups: [["What did the baseline score?", "Give the figure on the same test set, or say you did not run one and should have."], ["What if the budget were ten times larger?", "Say what you would try and what you expect it to improve, and how you would check."], ["What would make you replace it?", "A measured trigger: quality falls below a threshold, cost rises, or a requirement changes."]] },
    { q: "Was your approach over-engineered?",
      weak: "No, everything was necessary.",
      strong: "Point to the simplest version that would have worked, which parts earned their place with evidence, and one I would drop now.",
      points: ["honest", "evidence per part"] },
  ],
  checked: {"source": "Chip Huyen, Designing Machine Learning Systems: baselines and trade-offs", "date": "24 December 2026"},
});
