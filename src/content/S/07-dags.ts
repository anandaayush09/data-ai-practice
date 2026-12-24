import { c } from '../schema';
export default c({
  title: "DAGs and confounders",
  depth: "conceptual",
  level: { da: 0 },
  understand: {
    what: "A diagram of what causes what. A confounder causes both treatment and outcome; a collider is caused by both; a mediator sits on the path between.",
    why: "It tells you what to adjust for, and what not to.",
    when: "Any causal question from observational data.",
    how: "Draw variables and arrows from domain knowledge. Adjust for common causes. Do not adjust for colliders or, for a total effect, mediators.",
    misleads: "Adding every column as a control can create bias. The diagram is an assumption that data alone cannot confirm.",
  },
  practice: [
    { kind: "choice", prompt: "Does a loyalty app raise spending? Which should you adjust for?", options: ["Spending before joining", "Store visits caused by app notifications", "Redeemed app coupons"], answer: [0], why: "Earlier spending affects both joining and later spending. Visits and coupons are results of the app, so adjusting for them removes part of the effect." },
  ],
  interview: [{ q: "What is a confounder?", weak: "A variable that is correlated with the outcome.",
    strong: "A common cause of the treatment and the outcome, which makes them move together even without a causal link. Randomisation removes it; otherwise I adjust for measured ones and admit unmeasured ones may remain.",
    points: ["common cause", "randomisation", "unmeasured limit"] }],
  cards: [["Should you control for a collider?", "No, it creates a false association."], ["What breaks all confounding paths into treatment?", "Randomisation."]],
  more: "Search: Causal Inference for the Brave and True (free online).",
});
