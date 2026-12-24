import { c } from '../schema';
export default c({
  title: "Uplift",
  depth: "conceptual",
  level: { da: 0 },
  types: ["product", "risk"],
  understand: {
    what: "Predicting how much a treatment changes each person's outcome, rather than the outcome itself.",
    why: "Offers should go to people who act because of them, not to those who would have anyway.",
    when: "Targeting discounts, calls or reminders, with data from a randomised test.",
    how: "Fit separate models for treated and untreated (or other meta-learners), take the difference, and judge with uplift or Qini curves.",
    misleads: "A churn model ranks who is likely to leave, not who can be persuaded. Some people respond negatively to contact.",
  },
  practice: [
    { kind: "choice", prompt: "Which customers should a costly retention offer target?", options: ["Those likely to stay only if offered", "Those most likely to leave whatever happens", "Those who will stay anyway"], answer: [0], why: "Only the persuadable change their behaviour because of the offer." },
  ],
  interview: [{ q: "How is uplift modelling different from churn prediction?", weak: "It is a better churn model.",
    strong: "Churn prediction estimates who will leave. Uplift estimates the change in that chance caused by an action, which needs treated and untreated data, ideally randomised. It tells you whom to act on.",
    points: ["effect of action", "needs experiment data", "targeting"] }],
  cards: [["Which group do you target?", "The persuadable."], ["What data makes uplift trustworthy?", "A randomised treatment."]],
  more: "Search: uplift modelling meta-learners.",
});
