import { d, r } from '../../schema';
export default d({
  teach: "Teams disagree. The interviewer wants to know whether you can disagree usefully: stating your view, hearing the other, deciding and moving on without damage.\n\n### Pick the right story\nChoose a disagreement about work: an approach, a priority, a definition, a deadline. Avoid personal quarrels and stories where you were simply right and they were simply foolish.\n\n### What to show\n1. What the disagreement was, neutrally.\n2. What the other person was worried about. State it so well that they would agree.\n3. What you did to resolve it: asked questions, looked for data, ran a small test, agreed who decides.\n4. The outcome, and the relationship afterwards.\n\n### Evidence beats repetition\nTwo people repeating opinions get nowhere. \"Let us try both on last month's data\" turns an argument into a question that can be answered.\n\n### Losing is a fine story\nIf the decision went against you, say how you committed to it and what you watched for afterwards. That shows you can work in a team, which is what is being asked.\n\n### Language\nUse \"we saw it differently\", not \"he was wrong\". Do not describe motives you cannot know.\n\n### Escalation\nTaking it to a manager is reasonable when the two of you cannot decide and the delay matters. Say that you told the other person first, and that you presented both views fairly.\n\n### Follow up\nSaying what you watched for afterwards, or that you thanked them for the objection, shows the matter was closed and not merely dropped.\n\n### Keep it short\nAbout two minutes is enough. If they want the detail of the argument, they will ask for it, and you will have something left to say.",
  example: { kind: "text",
      code: "An invented example. Question: \"Tell me about a disagreement with a teammate.\"",
      output: "On a dashboard project my teammate wanted to report average delivery time, and I wanted the median. Their point was that the operations head already knew the average and would not trust a new figure. Mine was that a few very late orders were dragging it up. I suggested we plot both for three months and show the difference to the head. It was clear that the average moved with a handful of outliers. We agreed to show the median with the 90th percentile, and keep the average in a footnote for continuity. They presented it, and we split later projects the same way.",
      steps: ["The disagreement is stated without blame.", "The other view is given its real reason.", "A small comparison replaces argument.", "The outcome keeps something from both sides, and the relationship continues."] },
  practice: [
    { kind: "choice", prompt: "Which sentence shows the most maturity?",
      options: ["Their concern was that users already trusted the old figure, which was fair", "They did not understand statistics", "I kept explaining the numbers in different ways until they finally gave up", "We never disagree"],
      answer: [0], why: "It states the other view so they would recognise it." },
    { kind: "case", prompt: "Prepare one disagreement of your own.", steps: [{"ask": "What was it about, in one neutral sentence?", "model": "The choice at stake, not the people."}, {"ask": "What was the other side’s best argument?", "model": "As they would put it."}, {"ask": "What did you do to decide?", "model": "A question, data, a test or an agreed decider."}, {"ask": "How did it end, and how do you work together now?", "model": "The outcome and one sign the relationship held."}] },
    { kind: "choice", prompt: "Find the flaw.", code: r`We disagreed about the model. I knew mine was better, so I
built it anyway over the weekend and showed the manager.`,
      options: ["The candidate simply overrode the other person, with no evidence or listening", "It concerns a deadline, which makes the conflict sound smaller than it was to them", "It has an outcome", "It is brief"],
      answer: [0], why: "Doing it your way in secret avoids the disagreement and damages trust." },
  ],
  held: { kind: "choice", prompt: "A decision goes against your recommendation. What should you do?",
      options: ["Say your concern once clearly, then carry it out well and watch the measure you were worried about", "Carry it out, but make clear to the team that you disagreed, so the outcome is not put down to you", "Raise it again at each review with new arguments until the people deciding see the problem you see", "Carry out the decision, and quietly prepare your own version in case theirs fails as you expect"],
      answer: [0], why: "Disagree openly, then commit, and let evidence reopen it if needed." },
  interview: [
    { q: "Describe a conflict in a team and how you handled it.",
      weak: "I avoid conflicts and adjust with everyone.",
      strong: "A real disagreement about work, both views stated fairly, how evidence or a test settled it, and how we worked together after.",
      points: ["their view fairly", "how it was resolved", "relationship"],
      followups: [["What if the test had supported them?", "I would have gone with their choice, and said what I learned."], ["How did you raise it?", "Directly and privately first, with the reason, not in front of others."], ["Is there anything you would do differently?", "For example, agree the definition before building."]] },
    { q: "How do you handle feedback you disagree with?",
      weak: "I accept it all.",
      strong: "I ask for a specific example, say what I see differently, try the suggestion where the cost is small, and come back with what happened.",
      points: ["asks for examples", "tries and reports"] },
  ],
  checked: {"source": "MIT Career Advising: the STAR method for behavioural interviews", "url": "https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/", "date": "24 December 2026"},
});
