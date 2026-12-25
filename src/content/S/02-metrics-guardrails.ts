import { c } from '../schema';
export default c({
  title: "Primary and guardrail metrics",
  depth: "working",
  understand: {
    what: "One primary metric decides the test; guardrails must not get worse; secondary metrics explain.",
    why: "With many metrics, something always moves, and you can pick whichever flatters.",
    how: "Choose a primary close to the goal yet quick to measure and not too noisy. Add guardrails for money, quality and speed, each with a limit.",
    when: "Every experiment.",
    alternatives: "A combined score, when trade-offs are agreed in advance.",
    misleads: "A short-term proxy such as clicks can rise while the long-term outcome falls.",
  },
  practice: [
    { kind: "choice", prompt: "A test of bigger discount banners. Which are sensible **guardrails**?", options: ["Margin per order", "Refund rate", "Clicks on the banner", "Banner colour"], answer: [0, 1], why: "Discounts can raise orders while losing money or increasing returns." },
  ],
  interview: [{ q: "The primary metric is up 3% but page load is 20% slower. Ship it?", weak: "Yes, the primary metric improved.",
    strong: "Check the guardrail limit agreed beforehand. If latency breaches it, I do not ship as is; I fix the speed and retest, because slower pages tend to cost more later than the short window shows.",
    points: ["pre-agreed limit", "long-term cost", "fix and retest"] }],
  apply: [["Banking", "Approvals up with default rate as guardrail."], ["Travel", "Bookings up with cancellations as guardrail."], ["Voice agents", "Shorter calls with resolution rate as guardrail."]],
  cards: [["How many primary metrics?", "One."], ["What is a guardrail for?", "To stop a win that causes harm elsewhere."]],
  more: "Related: KPI design.",
});
