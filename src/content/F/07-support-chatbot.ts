import { c } from '../schema';
export default c({
  title: "Support chatbot design",
  depth: "working",
  understand: {
    what: "A worked design for a customer support assistant: intents, knowledge, actions, escalation and measurement.",
    why: "It is the most common AI design question.",
    how: "Classify intent, answer from help articles, act through authorised tools, hand to a person with context, and measure resolution and wrong actions.",
    when: "Design rounds and real support products.",
    misleads: "Deflection rate can rise while customers give up unhappy.",
  },
  practice: [
    { kind: "case", prompt: "Design support for refunds in a food delivery app.", steps: [{"ask": "Which parts are model and which are code?", "model": "The model reads the request and writes replies; code checks eligibility, amounts and permissions and performs the refund."}, {"ask": "When does a person take over?", "model": "Above an amount limit, repeated claims, anger or safety issues, or low confidence."}, {"ask": "How do you know it is safe to launch?", "model": "Replay past tickets, compare decisions with agents, start with a small share and approval, watch refund errors."}] },
  ],
  interview: [{ q: "What metrics show the bot works?", weak: "How many chats it handles.",
    strong: "Verified resolution, repeat contact, escalation quality, wrong-action rate, satisfaction and cost per resolved case, not deflection alone.",
    points: ["resolution not deflection", "safety metric"] }],
  apply: [["E-commerce", "Order and refund help."], ["Travel", "Changes and cancellations."], ["Banking", "Card queries with strict limits."]],
  cards: [["What must go with a human handoff?", "The conversation and what was tried."], ["Why is deflection a weak metric?", "Giving up counts as success."]],
});
