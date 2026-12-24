import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Human approval before risky actions",
  depth: "working",
  understand: {
    what: "The run pauses, shows a person what is about to happen, and continues with their answer.",
    why: "It is the main safeguard for actions that are costly or cannot be undone.",
    how: "Call `interrupt(payload)` inside a node; resume with `Command(resume=value)` on the same thread. The node runs again from its start, so put side effects after the interrupt.",
    when: "Money, messages to customers, deletions, access changes.",
    misleads: "Asking approval for everything trains people to click yes without reading.",
    code: r`from langgraph.types import interrupt, Command

def pay(state):
    ok = interrupt({"action": "pay", "amount": state["amount"]})
    return {"status": "paid" if ok else "rejected"}

app.invoke(Command(resume=True), cfg)`,
  },
  practice: [{ kind: "python", packages: ["langgraph"], prompt: "`sent` records real payments. Fix `pay` so nothing is sent before approval and nothing at all when rejected.",
    starter: r`from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import interrupt, Command

sent = []

class State(TypedDict):
    amount: int
    status: str

def pay(state):
    sent.append(state["amount"])
    ok = interrupt({"amount": state["amount"]})
    return {"status": "paid" if ok else "rejected"}

g = StateGraph(State)
g.add_node("pay", pay)
g.add_edge(START, "pay")
g.add_edge("pay", END)
app = g.compile(checkpointer=InMemorySaver())`,
    solution: r`from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import interrupt, Command

sent = []

class State(TypedDict):
    amount: int
    status: str

def pay(state):
    ok = interrupt({"amount": state["amount"]})
    if ok:
        sent.append(state["amount"])
    return {"status": "paid" if ok else "rejected"}

g = StateGraph(State)
g.add_node("pay", pay)
g.add_edge(START, "pay")
g.add_edge("pay", END)
app = g.compile(checkpointer=InMemorySaver())`,
    tests: r`cfg = {"configurable": {"thread_id": "1"}}
app.invoke({"amount": 50}, cfg)
assert sent == []
assert app.invoke(Command(resume=True), cfg)["status"] == "paid"
assert sent == [50]
cfg = {"configurable": {"thread_id": "2"}}
app.invoke({"amount": 70}, cfg)
assert app.invoke(Command(resume=False), cfg)["status"] == "rejected"
assert sent == [50]`, bug: true }],
  interview: [{ q: "Where do you place human approval in an agent, and what does the reviewer see?", weak: "At the end, show them the answer.",
    strong: "Just before the irreversible step. The reviewer sees the exact action, its arguments, the evidence behind it and the effect, and can approve, edit or reject. I log the decision, and keep low-risk actions automatic so attention is not wasted.",
    points: ["before the irreversible step", "exact action and evidence", "approve, edit or reject", "audit log"] }],
  apply: [["Banking", "Approve a refund above a limit."], ["HR and recruiting", "Confirm before a rejection email is sent."], ["Cybersecurity", "Approve blocking an account."]],
  cards: [["How do you resume after an interrupt?", "`Command(resume=value)` on the same thread."], ["What runs again on resume?", "The whole interrupted node."]],
  more: "LangGraph docs: human-in-the-loop.",
});
