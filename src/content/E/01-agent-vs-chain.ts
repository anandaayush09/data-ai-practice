import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Agents, chains and when to use neither",
  depth: "working",
  understand: {
    what: "A chain runs fixed steps in a fixed order. An agent lets the model decide which action to take next, repeating until it is done.",
    why: "Choosing an agent where a chain would do adds cost, delay and ways to fail. It is the first design question in interviews.",
    how: "Start with plain code. Add one model call. Add a chain for known steps. Use an agent only when the path cannot be known in advance and results of one action change what comes next.",
    when: "Agents for open-ended tasks such as investigating an issue across several systems.",
    alternatives: "A router that picks one of a few fixed chains gives much of the flexibility with far more control.",
    misleads: "A demo where the agent succeeds once says little. Reliability drops as the number of free choices grows.",
    code: r`def chain(q):
    return answer(q, retrieve(q))          # same path every time

def agent(q, limit=5):
    history = [q]
    for _ in range(limit):
        action = model(history)            # the model chooses
        if action.name == "finish":
            return action.text
        history.append(TOOLS[action.name](action.arg))`,
  },
  practice: [
    { kind: "choice", prompt: "Which of these needs an agent rather than a fixed chain?", options: ["Translate each incoming ticket into English, then classify it by topic and by how urgent it is", "Find why a customer was charged twice, checking whichever systems the evidence points to", "Summarise a document", "Extract fields from an invoice into a schema"], answer: [1], why: "Only there does each finding decide the next step." },
    { kind: "python", prompt: "Write `route(message)` returning `\"refund\"`, `\"tracking\"` or `\"human\"`. Refund words: refund, money back. Tracking words: where is, track. A message matching both, or neither, goes to a human.",
      starter: r`def route(message):
    if "refund" in message:
        return "refund"
    return "tracking"`,
      solution: r`def route(message):
    text = message.lower()
    refund = any(w in text for w in ("refund", "money back"))
    tracking = any(w in text for w in ("where is", "track"))
    if refund != tracking:
        return "refund" if refund else "tracking"
    return "human"`,
      tests: r`assert route("I want my Money Back") == "refund"
assert route("Where is my parcel?") == "tracking"
assert route("track it or refund me") == "human"
assert route("hello") == "human"` },
  ],
  interview: [{ q: "When would you not use an agent?", weak: "Agents are best for any LLM feature.",
    strong: "When the steps are known, latency or cost matter, or a wrong action is expensive. A chain or router is easier to test and debug. I move to an agent only when the path really depends on what is found, and then I bound it with a step limit, narrow tools and approval for risky actions.",
    points: ["known path means chain", "cost and latency", "testability", "bounds if an agent is needed"] }],
  apply: [["Customer support", "Fixed flow for order status, agent only for unusual disputes."], ["Developer tools", "An agent that reads files and runs tests to fix a bug."], ["Banking", "A chain for KYC checks, because every step is mandated."]],
  cards: [["What makes a system an agent?", "The model chooses the next action based on results."], ["Name a middle option between chain and agent.", "A router over fixed workflows."]],
  more: "Anthropic: Building effective agents.",
});
