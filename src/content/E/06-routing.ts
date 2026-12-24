import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Conditional edges and routing",
  depth: "working",
  understand: {
    what: "A conditional edge picks the next node by looking at the state.",
    why: "Branches, loops and escalation are all routing.",
    how: "`add_conditional_edges(source, function)` where the function returns the next node's name or `END`.",
    when: "Different handling by intent, confidence or risk.",
    misleads: "Routing on free model text breaks on a stray capital or full stop. Make the model choose from fixed labels and handle anything else.",
    code: r`def pick(state):
    if state["confidence"] < 0.6:
        return "human"
    return "reply"

g.add_conditional_edges("classify", pick)`,
  },
  practice: [{ kind: "python", packages: ["langgraph"], prompt: "Finish `pick` so that: amount above 1000 goes to `approve`, confidence below 0.6 goes to `human`, otherwise `auto`. Check the confidence first.",
    starter: r`from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    amount: int
    confidence: float
    path: str

def pick(state):
    return "auto"

g = StateGraph(State)
for name in ("auto", "approve", "human"):
    g.add_node(name, lambda s, n=name: {"path": n})
    g.add_edge(name, END)
g.add_conditional_edges(START, pick, ["auto", "approve", "human"])
app = g.compile()`,
    solution: r`from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    amount: int
    confidence: float
    path: str

def pick(state):
    if state["confidence"] < 0.6:
        return "human"
    if state["amount"] > 1000:
        return "approve"
    return "auto"

g = StateGraph(State)
for name in ("auto", "approve", "human"):
    g.add_node(name, lambda s, n=name: {"path": n})
    g.add_edge(name, END)
g.add_conditional_edges(START, pick, ["auto", "approve", "human"])
app = g.compile()`,
    tests: r`go = lambda a, c: app.invoke({"amount": a, "confidence": c})["path"]
assert go(10, 0.9) == "auto"
assert go(5000, 0.9) == "approve"
assert go(5000, 0.2) == "human"` }],
  interview: [{ q: "How do you decide when to hand over to a human?", weak: "When the model says it is unsure.",
    strong: "From signals I can check: action risk and value, failed validations, repeated retries, low classifier confidence measured against real outcomes, or the user asking. The thresholds come from an evaluation set and the cost of each kind of mistake.",
    points: ["risk and value", "failed checks", "calibrated confidence", "user request"] }],
  apply: [["Banking and fraud", "Large transfers go to approval."], ["Customer support", "Angry or legal messages go to a person."], ["Healthcare", "Any symptom on a red-flag list escalates."]],
  cards: [["What does a routing function return?", "The name of the next node, or END."], ["Why use fixed labels?", "So code can handle every case reliably."]],
  more: "LangGraph docs: conditional edges.",
});
